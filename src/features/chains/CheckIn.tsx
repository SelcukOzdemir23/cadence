import React, {useContext} from 'react';
import {Pressable, Text, View} from 'react-native';
import type {Chain} from '../../data/chains';
import {Colors} from '../../shared/theme';
import {tr} from '../../shared/tr';
import {localized} from './Quantity';

type Props = {chain: Chain; busy: boolean; edit: () => void; mark: () => void};

export function CheckIn({chain, busy, edit, mark}: Props) {
  const c = useContext(Colors);
  const {amount, goal: {target, unit}} = chain;
  const progress = amount !== null
    ? localized(amount) + (target !== null ? ' / ' + localized(target) : '') + (unit ? ' ' + unit : '')
    : target !== null ? tr.goal + ' · ' + localized(target) + (unit ? ' ' + unit : '') : '';
  const today = chain.days[chain.days.length - 1];
  const status = !today.tracked ? tr.empty : today.completed ? tr.done : tr.open;
  const action = today.completed ? tr.undo : tr.complete;
  const text = {fontSize: 16, fontWeight: '500' as const};
  return (
      <View style={{flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center',
        justifyContent: 'space-between', columnGap: 12}}>
        <Pressable accessibilityRole="button" onPress={edit} disabled={busy}
          accessibilityLabel={[chain.name, tr.today, status, progress, tr.edit].join(', ')}
          style={{minHeight: 48, minWidth: 48, justifyContent: 'center', flexShrink: 1}}>
          <Text accessibilityLiveRegion="polite" style={{...text, color: progress ? c.ink : c.secondary}}>
            {progress || tr.today + ' · ' + status}
          </Text>
        </Pressable>
        {today.tracked && (
          <Pressable accessibilityRole="button" accessibilityLabel={chain.name + ', ' + action}
            disabled={busy} onPress={mark}
            style={({pressed}) => ({minHeight: 48, minWidth: today.completed ? 64 : 124, paddingHorizontal: 16, borderRadius: 14,
              backgroundColor: today.completed ? 'transparent' : c.accent, justifyContent: 'center',
              opacity: pressed ? 0.55 : 1})}>
            <Text style={{color: today.completed ? c.accent : c.surface, textAlign: 'center',
              fontSize: 16, fontWeight: '600'}}>{action}</Text>
          </Pressable>
        )}
      </View>
  );
}
