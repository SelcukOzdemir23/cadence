import React, {useContext, useState} from 'react';
import {Pressable, Text, View, useWindowDimensions} from 'react-native';
import Svg, {Circle, G, Path} from 'react-native-svg';
import type {RecentDay} from '../data/chains';
import {Colors} from './theme';
import {label, tr} from './tr';

// The concave sides meet each completed day tangentially. A gap ends both joins.
export function Links({days}: {days: RecentDay[]}) {
  const c = useContext(Colors);
  const [width, measure] = useState(0);
  const step = width / days.length;
  const radius = Math.min(15, step * 0.38);
  return (
    <View onLayout={e => measure(e.nativeEvent.layout.width)} style={{height: 40}}>
      {width > 0 && <Svg width={width} height={40} accessible={false}>
        {days.map(({completed, tracked, date}, i) => {
          const today = i === days.length - 1;
          const mid = step / 2;
          const r = radius;
          return (
            <G key={date} x={step * i + mid} y={16}>
              {completed && days[i + 1]?.completed && (
                <Path fill={c.accent} d={`M0 -${r} C${mid} -${r} ${mid * 0.55} -4 ${mid} -4
                  S${step - mid} -${r} ${step} -${r} V${r}
                  C${mid} ${r} ${mid * 1.45} 4 ${mid} 4 S${mid} ${r} 0 ${r}Z`} />
              )}
              {!tracked ? <Circle r={3} fill={c.line} /> : completed ? (
                <>
                  <Circle r={r} fill={c.accent} />
                  <Path d="M-6 0l4 4 8-9" strokeWidth={2.5} stroke={c.surface}
                    strokeLinecap="round" strokeLinejoin="round" fill="none" />
                </>
              ) : today ? (
                <Circle r={r - 1} stroke={c.accent} strokeWidth={2} fill={c.subtle} />
              ) : (
                <>
                  <Circle r={r * 0.71} stroke={c.secondary} strokeWidth={1.6} fill="none" />
                  <Path d="M-4 0H4" stroke={c.secondary} strokeWidth={2} strokeLinecap="round" />
                </>
              )}
              {today && <Path d="M-7 22H7" stroke={c.accent} strokeWidth={2.5} strokeLinecap="round" />}
            </G>
          );
        })}
      </Svg>}
    </View>
  );
}

export function Week({days, onPress}: {days: RecentDay[]; onPress: () => void}) {
  const c = useContext(Colors);
  const {fontScale, width} = useWindowDimensions();
  const descriptions = days.map(({date, completed, tracked}, i) => {
    const today = i === days.length - 1;
    return (today ? tr.today + ', ' : '') + label(date) + ' · ' +
      (completed ? tr.done : tracked ? (today ? tr.open : tr.missed) : tr.empty);
  });
  return (
    <Pressable accessibilityRole="button" accessibilityHint={tr.timeline} onPress={onPress}
      accessibilityLabel={descriptions.join('. ')} style={({pressed}) => ({
        gap: 7, minHeight: 48, paddingVertical: 6, opacity: pressed ? 0.65 : 1,
      })}>
      {width - 48 >= 147 * fontScale && (
        <View style={{flexDirection: 'row'}}>
          {days.map(({date}, i) => (
            <Text key={date} style={{flex: 1, textAlign: 'center', fontSize: 14,
              color: i === 6 ? c.accent : c.secondary, fontWeight: i === 6 ? '700' : '400'}}>
              {Number(date.slice(-2))}
            </Text>
          ))}
        </View>
      )}
      <Links days={days} />
    </Pressable>
  );
}
