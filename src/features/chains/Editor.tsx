import React, {useContext, useState} from 'react';
import {Text, TextInput} from 'react-native';
import {Colors} from '../../shared/theme';
import {Action} from '../../shared/Action';
import {tr} from '../../shared/tr';

export function Editor({onCreate}: {onCreate: (name: string) => Promise<void>}) {
  const c = useContext(Colors);
  const [name, change] = useState('');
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
      await onCreate(value);
    } catch {
      setBusy(false);
      setError(tr.createError);
    }
  }

  return (
    <>
      <Text style={{color: c.secondary, fontSize: 16}}>{tr.name}</Text>
      <TextInput autoFocus accessibilityLabel={tr.name} value={name} editable={!busy}
        placeholder={tr.example} placeholderTextColor={c.secondary} selectionColor={c.accent}
        returnKeyType="done" onSubmitEditing={submit}
        onChangeText={text => {change(text); setError('');}}
        style={{color: c.ink, fontSize: 22, minHeight: 56, paddingHorizontal: 0,
          borderBottomWidth: 2, borderColor: c.accent}} />
      {error ? <Text accessibilityRole="alert" style={{color: c.ink, fontSize: 16}}>{error}</Text> : null}
      <Action primary title={tr.create} onPress={submit} disabled={busy} />
    </>
  );
}
