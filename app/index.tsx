import React, {useEffect, useRef, useState} from 'react';
import {
  AccessibilityInfo, AppState, BackHandler, Linking, Pressable, ScrollView, StatusBar,
  Text, View, useColorScheme, useWindowDimensions,
} from 'react-native';
import {store, type Chain, type Goal, type Identity, type Snapshot} from '../src/data/chains';
import {Backup} from '../src/features/backup/Backup';
import {Timeline} from '../src/features/history/Timeline';
import {ChainRow} from '../src/features/chains/ChainRow';
import {Archive} from '../src/features/chains/Archive';
import {Entry} from '../src/features/chains/Entry';
import {GoalEditor} from '../src/features/chains/Quantity';
import {Editor} from '../src/features/chains/Editor';
import {Appearance} from '../src/shared/Appearance';
import {Action} from '../src/shared/Action';
import {Colors, defaults, palette, type Preferences} from '../src/shared/theme';
import {label, tr} from '../src/shared/tr';

type Page = 'backup' | 'chains' | 'create' | 'appearance' | 'rename' | 'archive' | 'options' | 'entry' | 'goal' | 'history';

export default function App() {
  const [prefs, setPrefs] = useState<Preferences>();
  const [selected, select] = useState<string | null>(null);
  const [page, navigate] = useState<Page>('chains');
  const [editing, setEditing] = useState<Chain>();
  const [saving, setSaving] = useState(false);
  const [snapshot, setSnapshot] = useState<Snapshot>();
  const [error, setError] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const [operationError, setOperationError] = useState(false);
  const latest = useRef(0);
  const scroll = useRef<ScrollView>(null);
  const revealNew = useRef(false);
  const system = useColorScheme();
  const {fontScale, width} = useWindowDimensions();
  const {theme, accent, focusChainId} = prefs ?? defaults;
  const dark = theme === 'system' ? system === 'dark' : theme === 'dark';
  const detail = snapshot?.chains.find(chain => chain.id === selected);

  const c = palette(dark, (detail && prefs?.accents[detail.id]) ?? accent);

  const pendingChain = useRef<string | null>(null);

  function widgetId(url: string | null) {
    return /^cadence:\/\/chain\/([a-f0-9-]{36})$/.exec(url ?? '')?.[1] ?? null;
  }

  async function refresh() {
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
  }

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
    revealNew.current = true;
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

  function edit(chain: Chain, form: 'entry' | 'goal') {
    setEditing(chain);
    navigate(form);
  }

  async function finishEdit(command: Promise<void>) {
    await command;
    await refresh();
    navigate('chains');
    AccessibilityInfo.announceForAccessibility(tr.saved);
  }

  function back() {
    if (page === 'backup' && saving) return true;
    setOperationError(false);
    if (page === 'rename' || (page === 'appearance' && detail)) navigate('options');
    else if (page !== 'chains') navigate('chains');
    else if (selected) select(null);
    else return false;
    return true;
  }

  async function mark(chain: Chain) {
    if (saving) return;
    const day = chain.days[chain.days.length - 1];
    setSaving(true);
    try {
      await store.mark(chain.id, day.date, !day.completed);
      await refresh();
    } catch {
      setError(true);
    } finally {
      setSaving(false);
    }
  }

  async function save(next: Preferences) {
    if (saving) return;
    setSaving(true);
    try {
      await store.savePreferences(next.theme, next.accent, next.focusChainId, next.accents);
      setPrefs(next);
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
    backup: tr.backup,
    history: detail?.name ?? tr.timeline, entry: editing?.name ?? tr.editEntry, goal: tr.adjust,
    appearance: tr.appearance, create: createTitle, rename: tr.rename,
    archive: tr.archives, chains: detail?.name ?? tr.list, options: detail?.name ?? tr.options,
  }[page];
  const compact = width <= 320 || fontScale > 1.35;
  const body = {color: c.secondary, fontSize: 16};
  const pinned = detail ? detail.id === focusChainId : Boolean(focusChainId);

  return (
    <Colors.Provider value={c}>
      <StatusBar backgroundColor={c.surface} barStyle={dark ? 'light-content' : 'dark-content'} />
      <ScrollView key={page + selected} ref={scroll} style={{backgroundColor: c.surface}}
        keyboardShouldPersistTaps="handled"
        onContentSizeChange={() => {
          if (revealNew.current && page === 'chains') {
            revealNew.current = false;
            scroll.current?.scrollToEnd({animated: false});
          }
        }}
        contentContainerStyle={{paddingHorizontal: 24, paddingTop: 44, paddingBottom: 80,
          gap: 12, maxWidth: 600, width: '100%', alignSelf: 'center'}}>
        {error ? (
          <>
            <Text accessibilityRole="alert" style={body}>{tr.error}</Text>
            <Action title={tr.retry} onPress={() => prefs ? refresh() : start()} />
          </>
        ) : !prefs || !snapshot ? <Text style={body}>{tr.loading}</Text> : (
          <>
            <View style={{flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center',
              justifyContent: 'space-between', columnGap: 12}}>
              {page !== 'chains' ? <Action title={page === 'create' || page === 'rename' ? tr.cancel : tr.back}
                onPress={back} />
                : detail ? <Action title={tr.list} onPress={() => select(null)} />
                : <Text style={body}>{label(snapshot.today)}</Text>}
              {page === 'chains' && <Action title={detail ? tr.options : tr.appearance}
                onPress={() => navigate(detail ? 'options' : 'appearance')} />}
            </View>
            <View style={{flexDirection: 'row', alignItems: 'center', gap: 8}}>
              <Text accessibilityRole="header" style={{flex: 1, fontSize: compact ? 26 : 40,
                fontWeight: '700', color: c.ink}}>{heading}</Text>
              {page === 'chains' && !detail && !empty && (
                <Pressable accessibilityRole="button" accessibilityLabel={tr.newChain}
                  onPress={() => navigate('create')}
                  style={{width: 48, height: 48, alignItems: 'center', justifyContent: 'center'}}>
                  <View style={{width: 24, height: 3, backgroundColor: c.accent}} />
                  <View style={{position: 'absolute', width: 3, height: 24, backgroundColor: c.accent}} />
                </Pressable>
              )}
            </View>
            {operationError && <Text accessibilityRole="alert" style={body}>{tr.failed}</Text>}
            {saveError && <Text accessibilityRole="alert" style={body}>{tr.preferenceError}</Text>}
            {page === 'backup' ? <Backup busy={saving} setBusy={setSaving} restored={() => {
              setSnapshot(undefined);
              setPrefs(undefined);
              select(null);
              navigate('chains');
              start();
              AccessibilityInfo.announceForAccessibility('Yedek geri yüklendi.');
            }} />
              : page === 'appearance' ? <Appearance chain={detail} value={prefs} busy={saving} save={save} />
              : page === 'history' && detail ? <Timeline chain={detail} today={snapshot.today}
                  refresh={refresh} edit={() => edit(detail, 'entry')} />
              : page === 'entry' && editing ? <Entry chain={editing}
                  save={(amount, note) => finishEdit(store.saveEntry(editing.id, editing.days[6].date, amount, note))} />
              : page === 'goal' && editing ? <GoalEditor initial={editing.nextGoal ?? editing.goal}
                  save={goal => finishEdit(store.schedule(editing.id, editing.days[6].date, goal.unit, goal.target))} />
              : page === 'create' ? <Editor onSave={create} />
              : page === 'rename' && detail ? <Editor initialName={detail.name} onSave={rename} />
              : page === 'archive' ? (
                <Archive items={snapshot.archived} busy={saving}
                  restore={item => manage(item, 'restore')} remove={item => manage(item, 'delete')} />
              ) : page === 'options' && detail ? (
                <>
                  <Action disabled={saving} title={tr.adjust} onPress={() => edit(detail, 'goal')} />
                  <Action disabled={saving} title={tr.rename} onPress={() => navigate('rename')} />
                  <Action disabled={saving} title={tr.appearance} onPress={() => navigate('appearance')} />
                  <Action disabled={saving} title={pinned ? tr.reset : tr.pin}
                    onPress={() => save({...prefs, focusChainId: pinned ? null : detail.id})} />
                  <View style={{borderTopWidth: 1, borderColor: c.line, paddingTop: 16}}>
                    <Text style={body}>{tr.archiveHint}</Text>
                    <Action disabled={saving} title={tr.archive} onPress={() => manage(detail, 'archive')} />
                  </View>
                  <Action disabled={saving} title={tr.remove} onPress={() => manage(detail, 'delete')} />
                </>
              ) : (
                <>
                  {empty && <Action primary title={hasArchive ? tr.noActive : tr.first}
                    onPress={() => navigate('create')} />}
                  {(detail ? [detail] : snapshot.chains).map(chain => (
                    <Colors.Provider key={chain.id} value={palette(dark, prefs.accents[chain.id] ?? accent)}>
                      <ChainRow chain={chain} busy={saving}
                        history={() => {select(chain.id); navigate('history');}}
                        edit={() => edit(chain, 'entry')} adjust={() => edit(chain, 'goal')}
                        open={detail ? undefined : () => select(chain.id)} mark={() => mark(chain)} />
                    </Colors.Provider>
                  ))}
                  {!detail && hasArchive && (
                    <Action title={tr.archives + ' (' + snapshot.archived.length + ')'}
                      onPress={() => navigate('archive')} />
                  )}
                  {!detail && <Action title={tr.backup} onPress={() => navigate('backup')} />}
                  {!detail && pinned && (
                    <Action disabled={saving} title={tr.reset}
                      onPress={() => save({...prefs, focusChainId: null})} />
                  )}
                </>
              )}
          </>
        )}
      </ScrollView>
    </Colors.Provider>
  );
}
