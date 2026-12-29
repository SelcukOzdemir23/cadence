import React, {useContext} from 'react';
import {Pressable, Text, View, useWindowDimensions} from 'react-native';
import type {Chain} from '../../data/chains';
import {Week} from '../../shared/Week';
import {Colors} from '../../shared/theme';
import {interval, tr} from '../../shared/tr';

type Props = {chain: Chain; open?: () => void; mark: () => void; busy: boolean};

export function ChainRow({chain, open, mark, busy}: Props) {
  const c = useContext(Colors);
  const {width, fontScale} = useWindowDimensions();
  const narrow = width <= 320 || fontScale > 1.35;
  const today = chain.days[chain.days.length - 1];
  const status = !today.tracked ? tr.empty : today.completed ? tr.done : tr.open;
  const action = today.completed ? tr.undo : tr.complete;
  const count = chain.current + ' ' + tr.day;
  const text = {fontSize: 16, color: c.secondary};
  return (
    <View style={{paddingVertical: 12, gap: 4, borderBottomWidth: 1, borderColor: c.line}}>
      {open ? (
        <Pressable accessibilityRole="button" accessibilityHint={tr.detail}
          accessibilityLabel={chain.name + ', ' + count} onPress={open}
          style={{minHeight: 48, flexDirection: narrow ? 'column' : 'row',
            alignItems: narrow ? 'flex-start' : 'center', gap: 12}}>
          <Text style={{fontSize: 22, flexShrink: 1, flexGrow: 1, fontWeight: '600', color: c.ink}}>
            {chain.name}
          </Text>
          <Text style={{fontSize: 18, fontWeight: '600', color: c.accent}}>{count}</Text>
        </Pressable>
      ) : (
        <View style={{marginBottom: 20}}>
          <Text style={{color: c.accent, fontSize: narrow ? 36 : 72, fontWeight: '600'}}>{count}</Text>
          <Text style={text}>{tr.longest} · {chain.longest} {tr.day}</Text>
        </View>
      )}
      <Week days={chain.days} />
      <View style={{flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center',
        justifyContent: 'space-between', columnGap: 12}}>
        <Text accessibilityLiveRegion="polite" style={text}>{tr.today} · {status}</Text>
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
      {!open && chain.periods.length > 0 && (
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
    </View>
  );
}
