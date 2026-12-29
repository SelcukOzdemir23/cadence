import React, {useContext} from 'react';
import {Text, View, useWindowDimensions} from 'react-native';
import type {RecentDay} from './store';
import {Colors} from './theme';
import {label, tr} from './tr';

export function Week({days}: {days: RecentDay[]}) {
  const c = useContext(Colors);
  const {fontScale, width} = useWindowDimensions();
  const vertical = width <= 320 || fontScale > 1.35;
  const descriptions = days.map(({date, completed}, i) => {
    const today = i === days.length - 1;
    return (today ? tr.today + ', ' : '') + label(date) + ' · ' +
      (completed ? tr.done : today ? tr.open : tr.empty);
  });

  if (vertical) {
    return <View style={{gap: 12}}>
      {days.map(({date}, i) => (
        <Text key={date} style={{fontSize: 16, color: c.ink}}>{descriptions[i]}</Text>
      ))}
    </View>;
  }

  return (
    <View accessible accessibilityLabel={descriptions.join('. ')}
      style={{flexDirection: 'row', paddingVertical: 8}}>
      {days.map(({date, completed}, i) => {
        const today = i === days.length - 1;
        const color = today || completed ? c.accent : c.secondary;
        return (
          <View key={date} style={{flex: 1, alignItems: 'center', gap: 10}}>
            <Text style={{fontSize: 14, fontWeight: '600', color}}>{Number(date.slice(-2))}</Text>
            <View style={{width: '100%', alignItems: 'center'}}>
              {completed && days[i + 1]?.completed && (
                <View style={{position: 'absolute', top: 12, left: '50%',
                  width: '100%', height: 6, backgroundColor: c.accent}} />
              )}
              <View style={{width: 30, height: 30, borderRadius: 15,
                borderWidth: 2, borderColor: color, alignItems: 'center',
                justifyContent: 'center', backgroundColor: completed ? color : c.surface}}>
                {completed && <View style={{width: 9, height: 15, marginBottom: 4,
                  borderRightWidth: 3, borderBottomWidth: 3, borderColor: c.surface,
                  transform: [{rotate: '45deg'}]}} />}
              </View>
            </View>
            {today && <View style={{width: 20, height: 3, backgroundColor: c.accent}} />}
          </View>
        );
      })}
    </View>
  );
}
