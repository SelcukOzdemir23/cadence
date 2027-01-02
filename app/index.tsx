import React, {useCallback, useEffect, useRef, useState} from 'react';
import {
  AccessibilityInfo, AppState, BackHandler, Linking, ScrollView, StatusBar,
  Text, View, useColorScheme, useWindowDimensions,
} from 'react-native';
import {store, type Chain, type Goal, type Identity, type Snapshot} from '../src/data/chains';
import {SafeAreaProvider, SafeAreaView, initialWindowMetrics} from 'react-native-safe-area-context';
import {BottomBar, type Section} from '../src/shared/BottomBar';
import {WeekOverview} from '../src/features/history/WeekOverview';
import {OrderEditor} from '../src/features/chains/OrderEditor';
import {CategoryEditor, changed, Feedback} from '../src/features/chains/Organization';
import {Home} from '../src/features/chains/Home';
import {IconButton} from '../src/shared/Icon';
import {Backup} from '../src/features/backup/Backup';
import {ChainStatistics} from '../src/features/history/ChainStatistics';
import {Timeline} from '../src/features/history/Timeline';
import {ChainRow} from '../src/features/chains/ChainRow';
import {Archive} from '../src/features/chains/Archive';
import {Reminder} from '../src/features/chains/Reminder';
import {Entry} from '../src/features/chains/Entry';
import {GoalEditor} from '../src/features/chains/Quantity';
import {Editor} from '../src/features/chains/Editor';
import {Appearance} from '../src/shared/Appearance';
import {Action} from '../src/shared/Action';
import {Colors, defaults, palette, type Preferences} from '../src/shared/theme';
import {label, tr} from '../src/shared/tr';

type Page = Section | 'category' | 'statistics' | 'order' | 'backup' | 'create' | 'appearance' | 'rename' | 'archive' | 'options' | 'entry' | 'goal' | 'history';

export default function App() {
  const [prefs, setPrefs] = useState<Preferences>();
  const [selected, select] = useState<string | null>(null);
  const [page, navigate] = useState<Page>('chains');
  const recoveryOrigin = useRef<'chains' | 'settings'>('settings');
  function openRecovery(target: 'archive' | 'backup') {
    recoveryOrigin.current = page === 'settings' ? 'settings' : 'chains';
    navigate(target);
  }
  const historyOrigin = useRef<'chains' | 'week' | 'detail'>('detail');
  const entryFromHistory = useRef(false);
  const [editing, setEditing] = useState<Chain>();
  const [saving, setSaving] = useState(false);
  const [snapshot, setSnapshot] = useState<Snapshot>();
  const [error, setError] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const [operationError, setOperationError] = useState(false);
  const latest = useRef(0);
  const [reveal, revealNew] = useState(false);
  const revealed = useCallback(() => revealNew(false), []);
  const system = useColorScheme();
  const {fontScale, width} = useWindowDimensions();
  const {theme, accent, focusChainId} = prefs ?? defaults;
  const dark = theme === 'system' ? system === 'dark' : theme === 'dark';
  const detail = snapshot?.chains.find(chain => chain.id === selected);

  const c = palette(dark, (detail && prefs?.accents[detail.id]) ?? accent);

  useEffect(() => {
    store.navigationTheme(dark, c.surface);
  }, [dark, c.surface]);

  const pendingChain = useRef<string | null>(null);

  function widgetId(url: string | null) {
    return /^cadence:\/\/chain\/([a-f0-9-]{36})$/.exec(url ?? '')?.[1] ?? null;
  }

  const refresh = useCallback(async () => {
    const request = ++latest.current;
    try {
      const data = await store.read();
      if (request === latest.current) {
        const id = pendingChain.current;
        pendingChain.current = null;
        if (id && data.chains.some(chain => chain.id === id)) {
          select(id);
          navigate('chains');
        }
        setSnapshot(data);
        setError(false);
      }
    } catch {
      if (request === latest.current) setError(true);
    }
  }, []);

  async function start() {
    try {
      const settings = await store.loadPreferences();
      select(settings.focusChainId);
      setPrefs(settings);
      await refresh();
    } catch {
      setError(true);
    }
  }

  async function create(name: string, goal: Goal) {
    await store.create(name, goal.unit, goal.target);
    await refresh();
    revealNew(true);
    navigate('chains');
  }

  async function rename(name: string) {
    if (!detail) return;
    await store.rename(detail.id, name);
    await refresh();
    navigate('chains');
  }

  async function manage(item: Identity, action: 'archive' | 'restore' | 'delete') {
    if (saving) return;
    setOperationError(false);
    setSaving(true);
    try {
      if (action === 'delete') {
        if (!await store.confirmDeletion(item.id, item.name)) return;
      } else {
        await store.setArchived(item.id, action === 'archive');
      }
      select(null);
      navigate('chains');
      await refresh();
      setPrefs(await store.loadPreferences());
    } catch {
      setOperationError(true);
    } finally {
      setSaving(false);
    }
  }

  const edit = useCallback((chain: Chain, form: 'entry' | 'goal', fromHistory = false) => {
    entryFromHistory.current = fromHistory;
    setEditing(chain);
    navigate(form);
  }, []);

  async function finishEdit(command: Promise<void>) {
    await command;
    await refresh();
    navigate(entryFromHistory.current ? 'history' : 'chains');
    AccessibilityInfo.announceForAccessibility(tr.saved);
  }

  function back() {
    if (page === 'backup' && saving) return true;
    setOperationError(false);
    if (page === 'history' && historyOrigin.current !== 'detail') {
      select(null);
      navigate(historyOrigin.current);
    } else if (page === 'entry' && entryFromHistory.current) navigate('history');
    else if (page === 'category' || page === 'rename' || page === 'goal' || (page === 'appearance' && detail)) navigate('options');
    else if (page === 'backup' || page === 'archive') navigate(recoveryOrigin.current);
    else if (page === 'appearance') navigate('settings');
    else if (page !== 'chains') navigate('chains');
    else if (selected) select(null);
    else return false;
    return true;
  }

  const haptic = prefs?.organization.haptic;
  const mark = useCallback(async (chain: Chain) => {
    if (saving) return;
    const day = chain.days[chain.days.length - 1];
    setSaving(true);
    try {
      const changed = await store.mark(chain.id, day.date, !day.completed);
      if (!changed) {
        await refresh();
        AccessibilityInfo.announceForAccessibility('Liste yenilendi. İşaret değişmedi.');
        return;
      }
      if (!day.completed && haptic) store.completionFeedback();
      AccessibilityInfo.announceForAccessibility(chain.name + ', ' + (day.completed ? tr.open : tr.done));
      await refresh();
    } catch {
      setError(true);
    } finally {
      setSaving(false);
    }
  }, [saving, refresh, haptic]);

  const act = useCallback((chain: Chain, target: 'detail' | 'history' | 'entry' | 'mark') => {
    if (target === 'mark') mark(chain);
    else if (target === 'entry') edit(chain, 'entry');
    else {
      select(chain.id);
      if (target === 'history') {historyOrigin.current = 'chains'; navigate('history');}
    }
  }, [edit, mark]);

  async function save(next: Preferences) {
    if (saving) return;
    setSaving(true);
    try {
      await store.savePreferences(next.theme, next.accent, next.focusChainId, next.accents, next.organization);
      setPrefs(next);
      if (page === 'category') navigate('options');
      setSaveError(false);
      if (next.focusChainId !== focusChainId) {
        AccessibilityInfo.announceForAccessibility(next.focusChainId ? tr.pinned : tr.cleared);
      }
    } catch {
      setSaveError(true);
    } finally {
      setSaving(false);
    }
  }

  useEffect(() => {
    const listener = Linking.addEventListener('url', ({url}) => {
      pendingChain.current = widgetId(url);
      refresh();
    });
    Linking.getInitialURL().then(url => {
      pendingChain.current ??= widgetId(url);
    }).catch(() => {}).finally(start);
    return () => listener.remove();
  }, []);

  useEffect(() => {
    if (!prefs) return;
    const listener = AppState.addEventListener('change', state => {
      if (state === 'active') refresh();
    });
    const midnight = new Date();
    midnight.setHours(24, 0, 0, 0);
    const timer = setTimeout(refresh, Math.max(1, midnight.getTime() - Date.now()));
    return () => {listener.remove(); clearTimeout(timer);};
  }, [prefs, snapshot]);

  useEffect(() => {
    const listener = BackHandler.addEventListener('hardwareBackPress', back);
    return () => listener.remove();
  }, [page, selected, detail, saving]);

  const empty = snapshot?.chains.length === 0;
  const hasArchive = Boolean(snapshot?.archived.length);
  const createTitle = empty && !hasArchive ? tr.first : tr.newChain;
  const heading = {
    category: 'Kategori', order: tr.reorder, week: tr.lastWeek, settings: tr.settings, backup: recoveryOrigin.current === 'chains' ? tr.fromBackup : tr.backup,
    statistics: detail?.name ?? tr.statistics, history: detail?.name ?? tr.timeline, entry: editing?.name ?? tr.editEntry, goal: tr.adjust,
    appearance: tr.appearance, create: createTitle, rename: tr.rename,
    archive: tr.archives, chains: detail?.name ?? tr.list, options: detail?.name ?? tr.options,
  }[page];
  const compact = width <= 320 || fontScale > 1.35;
  const body = {color: c.secondary, fontSize: 16};
  const pinned = detail ? detail.id === focusChainId : Boolean(focusChainId);

  const root = !error && prefs && snapshot && !detail &&
    (page === 'chains' || page === 'week' || page === 'settings') ? page : null;
  const home = root === 'chains';
  return (
    <SafeAreaProvider initialMetrics={initialWindowMetrics}>
    <Colors.Provider value={c}>
      <StatusBar backgroundColor={c.surface} barStyle={dark ? 'light-content' : 'dark-content'} />
      <SafeAreaView style={{flex: 1, backgroundColor: c.surface}}>
      <View style={{flex: 1}}>
      {prefs && snapshot && (
        <View style={{flex: 1}} pointerEvents={home ? 'auto' : 'none'}
          importantForAccessibility={home ? 'auto' : 'no-hide-descendants'}>
          <Home recover={openRecovery} data={snapshot} settings={prefs} dark={dark} busy={saving} act={act}
            organize={() => navigate('order')} create={() => navigate('create')}
            reveal={!!home && reveal} revealed={revealed} />
        </View>
      )}
      {root === 'week' && snapshot && <WeekOverview chains={snapshot.chains} open={chain => {
        historyOrigin.current = 'week';
        select(chain.id);
        navigate('history');
      }} />}
      {page === 'order' && snapshot && !error && <OrderEditor chains={snapshot.chains} close={back}
        save={async ids => {
          await store.reorder(ids);
          await refresh();
          navigate('chains');
        }} />}
      {!home && root !== 'week' && (page !== 'order' || error) && <ScrollView key={page + selected} style={{backgroundColor: c.surface, position: 'absolute',
        top: 0, left: 0, right: 0, bottom: 0}}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{paddingHorizontal: width < 360 ? 16 : 24, paddingTop: 8, paddingBottom: 48,
          gap: 12, maxWidth: 600, width: '100%', alignSelf: 'center'}}>
        {error ? (
          <>
            <Text accessibilityRole="alert" style={body}>{tr.error}</Text>
            <Action title={tr.retry} onPress={() => prefs ? refresh() : start()} />
          </>
        ) : !prefs || !snapshot ? <Text style={body}>{tr.loading}</Text> : (
          <>
            {!root && <View style={{flexDirection: 'row', alignItems: 'center', marginHorizontal: -10}}>
              <IconButton name="back" title={page === 'chains' ? tr.list : tr.back} onPress={back} />
              <View style={{flex: 1}}>
                {page === 'statistics' && <Text style={{...body, marginRight: 48, textAlign: 'center'}}>{tr.statistics}</Text>}
                {page === 'chains' && <Text style={{...body, textAlign: 'center'}}>{label(snapshot.today)}</Text>}
              </View>
              {page === 'chains' && <IconButton name="more" title={tr.options} onPress={() => navigate('options')} />}
            </View>}
            <Text accessibilityRole="header" style={{marginTop: root ? 24 : 0, fontFamily: 'serif', fontSize: compact ? 28 : 36, marginBottom: 8,
              letterSpacing: -0.9, fontWeight: '700', color: c.ink}}>{heading}</Text>
            {operationError && <Text accessibilityRole="alert" style={body}>{tr.failed}</Text>}
            {saveError && <Text accessibilityRole="alert" style={body}>{tr.preferenceError}</Text>}
            {page === 'settings' ? (
              <>
                <Action icon="appearance" next title={tr.appearance} onPress={() => navigate('appearance')} />
                <Action icon="backup" next title={tr.backup} onPress={() => openRecovery('backup')} />
                {hasArchive && <Action icon="archive" next title={tr.archives + ' (' + snapshot.archived.length + ')'}
                  onPress={() => openRecovery('archive')} />}
                <Feedback prefs={prefs} busy={saving} save={save} />
                {pinned && <Action icon="pin" disabled={saving} title={tr.reset}
                  onPress={() => save({...prefs, focusChainId: null})} />}
              </>
            ) : page === 'backup' ? <Backup restoreOnly={recoveryOrigin.current === 'chains'} busy={saving} setBusy={setSaving} restored={() => {
              setSnapshot(undefined);
              setPrefs(undefined);
              select(null);
              navigate('chains');
              start();
              AccessibilityInfo.announceForAccessibility('Yedek geri yüklendi.');
            }} />
              : page === 'appearance' ? <Appearance chain={detail} value={prefs} busy={saving} save={save}
                  choose={async icon => {
                    if (!detail || saving) return;
                    setSaving(true);
                    setSaveError(false);
                    try {
                      await store.setIcon(detail.id, icon);
                      await refresh();
                    } catch {
                      setSaveError(true);
                    } finally {
                      setSaving(false);
                    }
                  }} />
              : page === 'statistics' && detail ? <ChainStatistics chain={detail} today={snapshot.today} />
              : page === 'history' && detail ? <Timeline chain={detail} today={snapshot.today}
                  refresh={refresh} edit={() => edit(detail, 'entry', true)} />
              : page === 'entry' && editing ? <Entry chain={editing}
                  save={(amount, note) => finishEdit(store.saveEntry(editing.id, editing.days[6].date, amount, note))} />
              : page === 'category' && detail ? <CategoryEditor id={detail.id} prefs={prefs} busy={saving} save={save} />
              : page === 'goal' && editing ? <GoalEditor initial={editing.nextGoal ?? editing.goal}
                  save={goal => finishEdit(store.schedule(editing.id, editing.days[6].date, goal.unit, goal.target))} />
              : page === 'create' ? <Editor onSave={create} />
              : page === 'rename' && detail ? <Editor initialName={detail.name} onSave={rename} />
              : page === 'archive' ? (
                <Archive items={snapshot.archived} busy={saving}
                  restore={item => manage(item, 'restore')} remove={item => manage(item, 'delete')} />
              ) : page === 'options' && detail ? (
                <>
                  <Action icon="settings" next disabled={saving} title={tr.adjust} onPress={() => edit(detail, 'goal')} />
                  <Action icon="edit" next disabled={saving} title={tr.rename} onPress={() => navigate('rename')} />
                  <Action icon="appearance" next disabled={saving} title={tr.appearance} onPress={() => navigate('appearance')} />
                  <Action icon="tag" next disabled={saving} title={'Kategori · ' + (prefs.organization['category:' + detail.id] || 'Yok')}
                    onPress={() => navigate('category')} />
                  <Action icon="star" disabled={saving}
                    title={prefs.organization['favorite:' + detail.id] ? 'Favorilerden çıkar' : 'Favorilere ekle'}
                    onPress={() => save(changed(prefs, 'favorite:' + detail.id, prefs.organization['favorite:' + detail.id] ? undefined : '1'))} />
                  <Reminder dark={dark} chain={detail} allowed={snapshot.notificationsAllowed} refresh={refresh} />
                  <Action icon="pin" disabled={saving} title={pinned ? tr.reset : tr.pin}
                    onPress={() => save({...prefs, focusChainId: pinned ? null : detail.id})} />
                  <View style={{borderTopWidth: 1, borderColor: c.line, paddingTop: 16}}>
                    <Text style={body}>{tr.archiveHint}{detail.reminder ? ' Hatırlatma kapanır.' : ''}</Text>
                    <Action icon="archive" disabled={saving} title={tr.archive} onPress={() => manage(detail, 'archive')} />
                  </View>
                  <Action icon="trash" danger disabled={saving} title={tr.remove} onPress={() => manage(detail, 'delete')} />
                </>
              ) : detail && (
                <ChainRow chain={detail} stats={() => navigate('statistics')} busy={saving} history={() => {historyOrigin.current = 'detail'; navigate('history');}}
                  edit={() => edit(detail, 'entry')} mark={() => mark(detail)} />
              )}
          </>
        )}
      </ScrollView>}
      </View>
      {root && <BottomBar active={root} change={navigate} />}
      </SafeAreaView>
    </Colors.Provider>
    </SafeAreaProvider>
  );
}
