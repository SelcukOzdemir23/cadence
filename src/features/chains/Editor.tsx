import React, {useContext, useState} from 'react';
import {Text, TextInput} from 'react-native';
import {Colors} from '../../shared/theme';
import {Action} from '../../shared/Action';
import {tr} from '../../shared/tr';

type Props = {initialName?: string; onSave: (name: string) => Promise<void>};

export function Editor({initialName, onSave}: Props) {
  const c = useContext(Colors);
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
      await onSave(value);
    } catch {
      setBusy(false);
      setError(tr.createError);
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
      {error ? <Text accessibilityRole="alert" style={{color: c.ink, fontSize: 16}}>{error}</Text> : null}
      <Action primary title={initialName ? tr.save : tr.create} onPress={submit} disabled={busy} />
    </>
  );
}
