import React, {useEffect, useRef, useState} from 'react';
import {
  AccessibilityInfo, AppState, BackHandler, Pressable, ScrollView, StatusBar,
  Text, View, useColorScheme, useWindowDimensions,
} from 'react-native';
import {Appearance} from '../src/shared/Appearance';
import {Action} from '../src/shared/Action';
import {Week} from '../src/shared/Week';
import {Colors, defaults, palette, type Preferences} from '../src/shared/theme';
import {store, type RecentDay} from '../src/shared/store';
import {label, tr} from '../src/shared/tr';

export default function App() {
  const [prefs, setPrefs] = useState<Preferences>();
  const [detail, setDetail] = useState(false);
  const [appearance, showAppearance] = useState(false);
  const [saving, setSaving] = useState(false);
  const [days, setDays] = useState<RecentDay[]>([]);
  const [error, setError] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const latest = useRef(0);
  const system = useColorScheme();
  const {fontScale, width} = useWindowDimensions();
  const {theme, accent, focusChainId} = prefs ?? defaults;
  const dark = theme === 'system' ? system === 'dark' : theme === 'dark';
  const c = palette(dark, accent);
  const today = days[days.length - 1];

  async function refresh(date?: string) {
    const request = ++latest.current;
    try {
      const week = await (date ? store.complete(date) : store.read());
      if (request === latest.current) {
        setDays(week);
        setError(false);
      }
    } catch {
      if (request === latest.current) setError(true);
    }
  }

  async function start() {
    try {
      const settings = await store.loadPreferences();
      setDetail(settings.focusChainId === 'sample');
      setPrefs(settings);
      await refresh();
    } catch {
      setError(true);
    }
  }

  async function save(next: Preferences) {
    if (saving) return;
    setSaving(true);
    try {
      await store.savePreferences(next.theme, next.accent, next.focusChainId);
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

  useEffect(() => {start();}, []);

  useEffect(() => {
    if (!prefs) return;
    const listener = AppState.addEventListener('change', state => {
      if (state === 'active') refresh();
    });
    return () => listener.remove();
  }, [prefs]);

  useEffect(() => {
    const listener = BackHandler.addEventListener('hardwareBackPress', () => {
      if (appearance) showAppearance(false);
      else if (detail) setDetail(false);
      else return false;
      return true;
    });
    return () => listener.remove();
  }, [appearance, detail]);

  const heading = appearance ? tr.appearance : detail ? tr.title : tr.list;
  const compact = width <= 320 || fontScale > 1.35;
  const body = {color: c.secondary, fontSize: 16};

  return (
    <Colors.Provider value={c}>
      <StatusBar backgroundColor={c.surface} barStyle={dark ? 'light-content' : 'dark-content'} />
      <ScrollView key={heading} style={{backgroundColor: c.surface}}
        contentContainerStyle={{paddingHorizontal: 24, paddingTop: 48, paddingBottom: 80,
          gap: 16, maxWidth: 600, width: '100%', alignSelf: 'center'}}>
        {error ? (
          <>
            <Text accessibilityRole="alert" style={body}>{tr.error}</Text>
            <Action title={tr.retry} onPress={() => prefs ? refresh() : start()} />
          </>
        ) : !prefs || !today ? <Text style={body}>{tr.loading}</Text> : (
          <>
            <View style={{flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center',
              justifyContent: 'space-between', columnGap: 12}}>
              {appearance ? <Action title={tr.back} onPress={() => showAppearance(false)} />
                : detail ? <Action title={tr.list} onPress={() => setDetail(false)} />
                : <Text style={body}>{label(today.date)}</Text>}
              {!appearance && <Action title={tr.appearance} onPress={() => showAppearance(true)} />}
            </View>
            <Text accessibilityRole="header"
              style={{fontSize: compact ? 26 : 40, fontWeight: '700', color: c.ink}}>
              {heading}
            </Text>
            {saveError && <Text accessibilityRole="alert" style={body}>{tr.preferenceError}</Text>}
            {appearance ? (
              <Appearance value={prefs} busy={saving} save={save} />
            ) : (
              <>
                <View style={{borderTopWidth: 1, borderColor: c.line, paddingTop: 20}}>
                  <Text style={body}>{tr.sample}</Text>
                  {detail ? <Text style={{...body, marginTop: 12}}>{tr.recent}</Text> : (
                    <Pressable accessibilityRole="button" accessibilityHint={tr.detail}
                      onPress={() => setDetail(true)}
                      style={{minHeight: 52, flexDirection: 'row', alignItems: 'center'}}>
                      <Text style={{flex: 1, fontSize: 22, fontWeight: '600', color: c.ink}}>
                        {tr.title}
                      </Text>
                      <View style={{width: 10, height: 10, borderColor: c.accent,
                        borderRightWidth: 2, borderTopWidth: 2, transform: [{rotate: '45deg'}]}} />
                    </Pressable>
                  )}
                </View>
                <Week days={days} />
                <Text accessibilityLiveRegion="polite" style={{...body, color: c.ink}}>
                  {tr.today} · {today.completed ? tr.done : tr.open}
                </Text>
                {!today.completed && (
                  <Action primary title={tr.complete} onPress={() => refresh(today.date)} />
                )}
                {(detail || focusChainId) && (
                  <Action disabled={saving} title={focusChainId ? tr.reset : tr.pin}
                    onPress={() => save({...prefs, focusChainId: focusChainId ? null : 'sample'})} />
                )}
              </>
            )}
          </>
        )}
      </ScrollView>
    </Colors.Provider>
  );
}
