import React, {useContext} from 'react';
import {Pressable, Text, View, useWindowDimensions} from 'react-native';
import {Icon} from './Icon';
import {Colors} from './theme';
import {tr} from './tr';

const sections = [
  {id: 'chains', icon: 'today', title: tr.today},
  {id: 'week', icon: 'week', title: tr.week},
  {id: 'settings', icon: 'settings', title: tr.settings},
] as const;
export type Section = typeof sections[number]['id'];

type Props = {active: Section; change: (section: Section) => void};

export function BottomBar({active, change}: Props) {
  const c = useContext(Colors);
  const {width, fontScale} = useWindowDimensions();
  const stacked = width / fontScale < 365;
  return (
    <View style={{paddingHorizontal: 12, paddingVertical: 8, width: '100%', maxWidth: 520, alignSelf: 'center'}}>
      <View accessibilityRole="tablist" style={{flexDirection: 'row', backgroundColor: c.ink,
        borderRadius: stacked ? 24 : 32, padding: 5}}>
        {sections.map(({id, icon, title}) => {
          const selected = id === active;
          const color = selected ? c.accent : c.surface;
          return (
            <Pressable key={id} accessibilityRole="tab" accessibilityState={{selected}}
              accessibilityLabel={title} onPress={() => change(id)}
              style={({pressed}) => ({flex: 1, minHeight: 50, flexDirection: stacked ? 'column' : 'row',
                alignItems: 'center', justifyContent: 'center', paddingVertical: 6, gap: stacked ? 3 : 7,
                borderRadius: stacked ? 19 : 26, opacity: pressed ? 0.72 : 1,
                backgroundColor: selected ? c.surface : 'transparent'})}>
              <Icon name={icon} color={color} size={21} />
              <Text style={{fontSize: 14, fontWeight: selected ? '700' : '500', color,
                textAlign: 'center', flexShrink: 1}}>{title}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
