import React, {useContext} from 'react';
import {Text, View} from 'react-native';
import type {Chain} from '../../data/chains';
import {Action} from '../../shared/Action';
import {Colors} from '../../shared/theme';
import {interval, tr} from '../../shared/tr';

export function Resume({chain, mark, busy}: {chain: Chain; mark: () => void; busy: boolean}) {
  const c = useContext(Colors);
  const last = chain.periods[0];
  if (!last || chain.current || !chain.days[6].tracked) return null;
  const date = new Date(last.end + 'T00:00:00Z');
  date.setUTCDate(date.getUTCDate() + 1);
  const gap = date.toISOString().slice(0, 10);
  return (
    <View style={{gap: 8, paddingVertical: 12}}>
      <Text style={{color: c.ink, fontSize: 18, fontWeight: '600'}}>
        {interval(gap, gap)} · {tr.broken}
      </Text>
      <Text style={{color: c.secondary, fontSize: 16}}>
        {interval(last.start, last.end)} · {last.length} {tr.day}
      </Text>
      <Action primary disabled={busy} title={tr.resume} onPress={mark} />
    </View>
  );
}
