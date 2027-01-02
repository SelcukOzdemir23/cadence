import React, {useContext, useEffect, useRef, useState} from 'react';
import {AccessibilityInfo, Animated, Switch, Text, TextInput, View} from 'react-native';
import {Action} from '../../shared/Action';
import {Colors, type Preferences} from '../../shared/theme';

export function changed(prefs: Preferences, key: string, value?: string) {
  const organization = {...prefs.organization};
  if (value) organization[key] = value;
  else delete organization[key];
  return {...prefs, organization};
}

export function Feedback({prefs, busy, save}: {
  prefs: Preferences; busy: boolean; save: (value: Preferences) => void;
}) {
  const c = useContext(Colors);
  const title = 'Tamamlayınca titreşim';
  const enabled = !!prefs.organization.haptic;
  return (
    <View style={{flexDirection: 'row', alignItems: 'center', minHeight: 48, gap: 8}}>
      <Text style={{flex: 1, color: c.ink, fontSize: 16}}>{title}</Text>
      <Switch accessibilityLabel={title} disabled={busy} value={enabled}
        style={{minWidth: 52, minHeight: 48}} trackColor={{true: c.line, false: c.line}}
        thumbColor={enabled ? c.accent : c.secondary} onValueChange={on => save(changed(prefs, 'haptic', on ? '1' : undefined))} />
    </View>
  );
}

export function categories(prefs: Preferences) {
  return [...new Set(Object.entries(prefs.organization)
    .filter(([key]) => key.startsWith('category:')).map(([, name]) => name))]
    .sort((a, b) => a.localeCompare(b, 'tr'));
}

export function CategoryEditor({prefs, id, busy, save}: {
  prefs: Preferences; id: string; busy: boolean; save: (value: Preferences) => void;
}) {
  const c = useContext(Colors);
  const key = 'category:' + id;
  const [draft, setDraft] = useState(prefs.organization[key] ?? '');
  const value = draft.trim();
  const invalid = [...value].length > 32 || /[\u0000-\u001f\u007f-\u009f]/.test(value);
  return <>
    <Text style={{color: c.secondary, fontSize: 16}}>Bir ad yaz veya mevcut bir kategori seç.</Text>
    <TextInput accessibilityLabel="Kategori adı" placeholder="Örneğin Sağlık" placeholderTextColor={c.secondary}
      value={draft} onChangeText={setDraft} editable={!busy}
      style={{fontSize: 20, color: c.ink, minHeight: 54, borderBottomColor: c.accent, borderBottomWidth: 2}} />
    {invalid && <Text accessibilityRole="alert" style={{color: c.danger}}>En fazla 32 karakterlik tek satır kullan.</Text>}
    <Action primary disabled={busy || invalid || !value} title="Kaydet" onPress={() => save(changed(prefs, key, value))} />
    {prefs.organization[key] && <Action title="Kategoriden çıkar" disabled={busy} onPress={() => save(changed(prefs, key))} />}
    {categories(prefs).map(name => <Action key={name} title={name} selected={name === value}
      disabled={busy} onPress={() => setDraft(name)} />)}
  </>;
}

export function DailySummary({done, total}: {done: number; total: number}) {
  const c = useContext(Colors);
  const scale = useRef(new Animated.Value(1)).current;
  const previous = useRef(done);
  const reduced = useRef(true);
  useEffect(() => {
    const changed = (value: boolean) => {reduced.current = value;};
    AccessibilityInfo.isReduceMotionEnabled().then(changed).catch(() => changed(true));
    const listener = AccessibilityInfo.addEventListener('reduceMotionChanged', changed);
    return () => listener.remove();
  }, []);
  useEffect(() => {
    const increase = done > previous.current;
    previous.current = done;
    if (!increase || reduced.current) return;
    const pulse = Animated.sequence([1.06, 1].map(toValue =>
      Animated.timing(scale, {toValue, duration: 110, useNativeDriver: true})));
    pulse.start();
    return () => {pulse.stop(); scale.setValue(1);};
  }, [done, scale]);
  if (!total) return null;
  return (
    <View accessible accessibilityLabel={total + ' zincirden ' + done + ' tanesi tamamlandı'}
      style={{flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 10, paddingBottom: 6}}>
      <Animated.Text style={{fontSize: 17, fontWeight: '700', color: c.accent, transform: [{scale}]}}>
        {done} / {total}
      </Animated.Text>
      <Text style={{fontSize: 16, flexShrink: 1, color: c.secondary}}>tamamlandı</Text>
    </View>
  );
}
