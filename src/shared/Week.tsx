import React, {useContext} from 'react';
import {Pressable, Text, View, useWindowDimensions} from 'react-native';
import type {RecentDay} from '../data/chains';
import {Colors} from './theme';
import {label, tr} from './tr';

export function Week({days, onPress}: {days: RecentDay[]; onPress: () => void}) {
  const c = useContext(Colors);
  const {fontScale, width} = useWindowDimensions();
  const vertical = width <= 320 || fontScale > 1.35;
  const descriptions = days.map(({date, completed, tracked}, i) => {
    const today = i === days.length - 1;
    return (today ? tr.today + ', ' : '') + label(date) + ' · ' +
      (completed ? tr.done : tracked ? (today ? tr.open : tr.missed) : tr.empty);
  });

  if (vertical) {
    return <Pressable accessibilityRole="button" accessibilityHint={tr.timeline} accessibilityLabel={descriptions.join('. ')} onPress={onPress} style={{gap: 12}}>
      {days.map(({date}, i) => (
        <Text key={date} style={{fontSize: 16, color: c.ink}}>{descriptions[i]}</Text>
      ))}
    </Pressable>;
  }

  return (
    <Pressable accessibilityRole="button" accessibilityHint={tr.timeline} onPress={onPress} accessibilityLabel={descriptions.join('. ')}
      style={{flexDirection: 'row', paddingVertical: 8}}>
      {days.map(({date, completed, tracked}, i) => {
        const today = i === days.length - 1;
        const color = today || completed ? c.accent : c.secondary;
        const size = !tracked ? 6 : !completed && !today ? 22 : 30;
        return (
          <View key={date} style={{flex: 1, alignItems: 'center', gap: 10}}>
            <Text style={{fontSize: 14, fontWeight: '600', color}}>{Number(date.slice(-2))}</Text>
            <View style={{width: '100%', alignItems: 'center'}}>
              {completed && days[i + 1]?.completed && (
                <View style={{position: 'absolute', top: 12, left: '50%',
                  width: '100%', height: 6, backgroundColor: c.accent}} />
              )}
              <View style={{width: size, height: size, marginVertical: (30 - size) / 2, borderRadius: 15,
                borderWidth: tracked ? 2 : 0, borderColor: color, alignItems: 'center',
                justifyContent: 'center', backgroundColor: !tracked ? c.line : completed ? color : c.surface}}>
                {tracked && !completed && !today && <View style={{width: 10, height: 2, backgroundColor: color}} />}
                {completed && <View style={{width: 9, height: 15, marginBottom: 4,
                  borderRightWidth: 3, borderBottomWidth: 3, borderColor: c.surface,
                  transform: [{rotate: '45deg'}]}} />}
              </View>
            </View>
            {today && <View style={{width: 20, height: 3, backgroundColor: c.accent}} />}
          </View>
        );
      })}
    </Pressable>
  );
}
