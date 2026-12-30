import React, {useContext, useState} from 'react';
import {Pressable, Text, TextInput, View} from 'react-native';
import type {Goal} from '../../data/chains';
import {Colors} from '../../shared/theme';
import {Action} from '../../shared/Action';
import {tr} from '../../shared/tr';

const units = ['sayfa', 'tekrar', 'dakika', 'saat', 'metre', 'kilometre'];
export const blank: Goal = {unit: null, target: null};
export const localized = (value: string | null) => value?.replace('.', ',') ?? '';
export function decimal(text: string) {
  const input = text.trim().replace(',', '.');
  if (!input) return null;
  if (!/^[0-9]+([.][0-9]+)?$/.test(input)) throw new Error(tr.invalidAmount);
  return input;
}

export function NumberField({title, value, change, unit}: {
  title: string; value: string; change: (text: string) => void; unit?: string | null;
}) {
  const c = useContext(Colors);
  return (
    <View style={{gap: 4}}>
      <Text style={{fontSize: 16, color: c.secondary}}>{title}{unit ? ' · ' + unit : ''}</Text>
      <TextInput accessibilityLabel={title} inputMode="decimal" value={value} onChangeText={change}
        placeholder="—" placeholderTextColor={c.secondary} selectionColor={c.accent}
        style={{minHeight: 56, paddingHorizontal: 0, fontSize: 28, color: c.ink,
          borderBottomWidth: 1, borderColor: c.accent}} />
    </View>
  );
}

export function useGoal(initial: Goal = blank) {
  const [unit, setUnit] = useState(initial.unit ?? '');
  const [custom, setCustom] = useState(Boolean(initial.unit && !units.includes(initial.unit)));
  const [target, setTarget] = useState(localized(initial.target));
  function read(): Goal {
    if (custom && !unit.trim()) throw new Error(tr.invalidUnit);
    return {unit: unit.trim() || null, target: decimal(target)};
  }
  return {unit, setUnit, custom, setCustom, target, setTarget, read};
}

export function Quantity({draft}: {draft: ReturnType<typeof useGoal>}) {
  const c = useContext(Colors);
  return (
    <>
      <Text style={{fontSize: 16, color: c.secondary}}>{tr.unit}</Text>
      <View accessibilityRole="radiogroup" style={{flexDirection: 'row', flexWrap: 'wrap', gap: 8}}>
        {[tr.noUnit, ...units, tr.custom].map(option => {
          const custom = option === tr.custom;
          const unit = option === tr.noUnit ? '' : option;
          const active = draft.custom ? custom : draft.unit === unit;
          return (
            <Pressable key={option} accessibilityRole="radio" accessibilityState={{checked: active}}
              onPress={() => {
                if (active) return;
                draft.setCustom(custom);
                draft.setUnit(custom ? '' : unit);
              }}
              style={{minHeight: 48, minWidth: 48, justifyContent: 'center', paddingHorizontal: 14,
                borderWidth: 1, borderRadius: 12, borderColor: active ? c.accent : c.line,
                backgroundColor: active ? c.accent : c.surface}}>
              <Text style={{fontSize: 16, color: active ? c.surface : c.ink}}>{option}</Text>
            </Pressable>
          );
        })}
      </View>
      {draft.custom && <TextInput accessibilityLabel={tr.custom} value={draft.unit}
        placeholder={tr.unit} placeholderTextColor={c.secondary} onChangeText={draft.setUnit}
        style={{minHeight: 48, fontSize: 18, color: c.ink, borderBottomWidth: 1, borderColor: c.accent}} />}
      <NumberField title={tr.target} value={draft.target} change={draft.setTarget} />
      <Text style={{fontSize: 14, color: c.secondary}}>{tr.optionalGoal}</Text>
    </>
  );
}

export function GoalEditor({initial, save}: {initial: Goal; save: (value: Goal) => Promise<void>}) {
  const draft = useGoal(initial);
  const c = useContext(Colors);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function submit() {
    setBusy(true);
    try {
      await save(draft.read());
    } catch (e) {
      setError(e instanceof Error && [tr.invalidUnit, tr.invalidAmount].includes(e.message)
        ? e.message : tr.failed);
      setBusy(false);
    }
  }
  return <>
    <Text style={{fontSize: 16, color: c.secondary}}>{tr.tomorrowHint}</Text>
    <Quantity draft={draft} />
    {error && <Text accessibilityRole="alert" style={{color: c.ink}}>{error}</Text>}
    <Action primary title={tr.save} disabled={busy} onPress={submit} />
  </>;
}
