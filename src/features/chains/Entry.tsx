import React, {useContext, useState} from 'react';
import {Text, TextInput} from 'react-native';
import type {Chain} from '../../data/chains';
import {Action} from '../../shared/Action';
import {Colors} from '../../shared/theme';
import {label, tr} from '../../shared/tr';
import {decimal, localized, NumberField} from './Quantity';

type Props = {chain: Chain; save: (amount: string | null, note: string | null) => Promise<void>};

export function Entry({chain, save}: Props) {
  const c = useContext(Colors);
  const [amount, change] = useState(localized(chain.amount));
  const [note, setNote] = useState(chain.note ?? '');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const {unit, target} = chain.goal;
  async function submit() {
    setBusy(true);
    try {
      await save(decimal(amount), note.trim() ? note : null);
    } catch (e) {
      setBusy(false);
      setError(e instanceof Error && e.message === tr.invalidAmount ? tr.invalidAmount : tr.failed);
    }
  }
  return <>
    <Text style={{color: c.secondary, fontSize: 16}}>{label(chain.days[6].date)}</Text>
    <NumberField title={tr.amount} unit={unit} value={amount} change={change} />
    {target !== null && <Text style={{color: c.accent, fontSize: 16}}>
      {tr.goal} · {localized(target)} {unit}
    </Text>}
    <Text style={{color: c.secondary, fontSize: 16, marginTop: 12}}>{tr.note}</Text>
    <TextInput multiline accessibilityLabel={tr.note} value={note} onChangeText={setNote}
      textAlignVertical="top" selectionColor={c.accent}
      style={{color: c.ink, fontSize: 18, minHeight: 100, padding: 12,
        borderRadius: 12, borderWidth: 1, borderColor: c.line}} />
    <Text style={{color: c.secondary, fontSize: 14}}>{tr.entryHint}</Text>
    {error && <Text accessibilityRole="alert" style={{color: c.ink, fontSize: 16}}>{error}</Text>}
    <Action primary title={tr.save} onPress={submit} disabled={busy} />
  </>;
}
