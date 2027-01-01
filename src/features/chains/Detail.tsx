import React, {useContext} from 'react';
import {Text, View} from 'react-native';
import type {Chain} from '../../data/chains';
import {Action} from '../../shared/Action';
import {Colors} from '../../shared/theme';
import {interval, tr} from '../../shared/tr';
import {localized} from './Quantity';

type Props = {stats: () => void; chain: Chain; edit?: () => void; history: () => void};
export function Detail({chain, edit, history, stats}: Props) {
  const c = useContext(Colors);
  const text = {fontSize: 16, color: c.secondary};
  const next = chain.nextGoal;
  return (
    <>
      {chain.note && <Text selectable style={{...text, color: c.ink}}>{chain.note}</Text>}
      <View style={{borderTopWidth: 1, borderColor: c.line, marginTop: 14, paddingTop: 4}}>
        {edit && <Action icon="edit" title={tr.editEntry} onPress={edit} />}
        <Action icon="week" title={tr.statistics} onPress={stats} next />
        <Action icon="history" title={tr.timeline} onPress={history} next />
      </View>
      {next && <Text style={text}>
        {tr.tomorrow} · {[localized(next.target), next.unit].filter(Boolean).join(' ') || tr.noUnit}
      </Text>}
      {chain.periods.length > 0 && (
        <View style={{marginTop: 24, gap: 12}}>
          <Text accessibilityRole="header" style={{fontSize: 22, color: c.ink, fontWeight: '600'}}>
            {tr.history}
          </Text>
          {chain.periods.map(period => (
            <View key={period.start} accessible style={{flexDirection: 'row', flexWrap: 'wrap',
              justifyContent: 'space-between', gap: 8, paddingVertical: 8}}>
              <Text style={{...text, color: c.ink}}>{interval(period.start, period.end)}</Text>
              <Text style={{...text, color: c.accent, fontWeight: '600'}}>{period.length} {tr.day}</Text>
            </View>
          ))}
        </View>
      )}
    </>
  );
}
