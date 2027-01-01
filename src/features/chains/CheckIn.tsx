import React, {useContext} from 'react';
import {Pressable, Text, View, useWindowDimensions} from 'react-native';
import type {Chain} from '../../data/chains';
import {Colors} from '../../shared/theme';
import {Icon} from '../../shared/Icon';
import {tr} from '../../shared/tr';
import {localized} from './Quantity';

type Props = {chain: Chain; busy: boolean; edit: () => void; mark: () => void};

export function CheckIn({chain, busy, edit, mark}: Props) {
  const c = useContext(Colors);
  const {width, fontScale} = useWindowDimensions();
  const stack = width < 350 || fontScale > 1.2;
  const {amount, goal: {target, unit}} = chain;
  const progress = amount !== null
    ? localized(amount) + (target !== null ? ' / ' + localized(target) : '') + (unit ? ' ' + unit : '')
    : target !== null ? tr.goal + ' ' + localized(target) + (unit ? ' ' + unit : '') : tr.editEntry;
  const fraction = amount !== null && Number(target) > 0 ? Number(amount) / Number(target) : NaN;
  const today = chain.days[6];
  const done = today.completed;
  const action = done ? tr.undo : tr.complete;
  if (!today.tracked) return <Text style={{color: c.secondary, fontSize: 16}}>{tr.empty}</Text>;
  return (
    <View style={{flexDirection: stack ? 'column' : 'row', gap: 8}}>
      <Pressable accessibilityRole="button" onPress={edit} disabled={busy}
        accessibilityLabel={[chain.name, tr.today, done ? tr.done : tr.open, progress, tr.edit].join(', ')}
        style={({pressed}) => ({minHeight: 48, flexDirection: 'row', gap: 8, alignItems: 'center',
          flex: stack ? undefined : 1, opacity: pressed ? 0.55 : 1})}>
        <Icon name="edit" color={c.secondary} size={17} />
        <View style={{flexShrink: 1, gap: 5}}>
          <Text style={{color: amount === null ? c.secondary : c.ink, fontSize: 16}}>{progress}</Text>
          {Number.isFinite(fraction) && (
            <View style={{height: 3, backgroundColor: c.line}}>
              <View style={{height: 3, width: `${Math.min(1, fraction) * 100}%`, backgroundColor: c.accent}} />
            </View>
          )}
        </View>
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel={chain.name + ', ' + action}
        accessibilityState={{disabled: busy}} disabled={busy} onPress={mark}
        style={({pressed}) => ({minHeight: 48, minWidth: 126, paddingHorizontal: 14,
          paddingVertical: 10, borderRadius: 24, backgroundColor: done ? 'transparent' : c.accent,
          flexDirection: 'row', alignItems: 'center', gap: 8, justifyContent: 'center',
          opacity: pressed ? 0.65 : 1})}>
        <Icon name={done ? "undo" : "check"} size={17} color={done ? c.accent : c.surface} />
        <Text style={{color: done ? c.accent : c.surface, textAlign: 'center', flexShrink: 1,
          fontSize: 16, fontWeight: '600'}}>{action}</Text>
      </Pressable>
    </View>
  );
}
