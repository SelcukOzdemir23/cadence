import React, {useContext, useState} from 'react';
import {Text, TextInput} from 'react-native';
import {Colors} from '../../shared/theme';
import {Action} from '../../shared/Action';
import type {Goal} from '../../data/chains';
import {Quantity, blank, useGoal} from './Quantity';
import {tr} from '../../shared/tr';

type Props = {initialName?: string; onSave: (name: string, goal: Goal) => Promise<void>};

export function Editor({initialName, onSave}: Props) {
  const c = useContext(Colors);
  const [expanded, expand] = useState(false);
  const draft = useGoal();
  const [name, change] = useState(initialName ?? '');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit() {
    if (busy) return;
    const value = name.trim();
    if (!value || [...value].length > 80 || value.includes('\0')) {
      setError(tr.invalid);
      return;
    }
    setBusy(true);
    try {
      await onSave(value, expanded ? draft.read() : blank);
    } catch (e) {
      setBusy(false);
      setError(e instanceof Error && [tr.invalidUnit, tr.invalidAmount].includes(e.message)
        ? e.message : tr.createError);
    }
  }

  return (
    <>
      <Text style={{color: c.secondary, fontSize: 16}}>{tr.name}</Text>
      <TextInput autoFocus selectTextOnFocus accessibilityLabel={tr.name} value={name} editable={!busy}
        placeholder={tr.example} placeholderTextColor={c.secondary} selectionColor={c.accent}
        returnKeyType="done" onSubmitEditing={submit}
        onChangeText={text => {change(text); setError('');}}
        style={{color: c.ink, fontSize: 22, minHeight: 56, paddingHorizontal: 0,
          borderBottomWidth: 2, borderColor: c.accent}} />
      {!initialName && (expanded ? <Quantity draft={draft} />
        : <Action title={tr.configure} onPress={() => expand(true)} />)}
      {error ? <Text accessibilityRole="alert" style={{color: c.ink, fontSize: 16}}>{error}</Text> : null}
      <Action primary title={initialName ? tr.save : tr.create} onPress={submit} disabled={busy} />
    </>
  );
}
