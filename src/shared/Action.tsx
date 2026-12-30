import React, {useContext} from 'react';
import {Pressable, Text, View} from 'react-native';
import {Colors} from './theme';
import {Icon, type Glyph} from './Icon';

type Props = {
  title: string;
  onPress: () => void;
  primary?: boolean;
  selected?: boolean;
  disabled?: boolean;
  icon?: Glyph;
  swatch?: string;
  danger?: boolean;
  next?: boolean;
};

export function Action({title, onPress, primary, selected, disabled, icon, swatch, danger, next}: Props) {
  const c = useContext(Colors);
  const color = danger ? c.danger : primary ? c.surface : icon || selected !== undefined ? c.ink : c.accent;
  return (
    <Pressable onPress={onPress} disabled={disabled}
      accessibilityLabel={title}
      accessibilityRole={selected === undefined ? 'button' : 'radio'}
      accessibilityState={{checked: selected, disabled}}
      style={({pressed}) => ({
        minHeight: primary ? 54 : 48, minWidth: 48, maxWidth: '100%', flexDirection: 'row',
        gap: 12, alignItems: 'center', justifyContent: primary ? 'center' : 'flex-start',
        backgroundColor: primary ? c.accent : pressed ? c.subtle : 'transparent',
        opacity: disabled ? 0.6 : pressed ? 0.75 : 1, borderRadius: 14,
        paddingVertical: 12, paddingHorizontal: primary ? 16 : 0,
      })}>
      {icon && <Icon name={icon} color={color} size={20} />}
      {swatch && <View style={{width: 24, height: 24, borderRadius: 12, backgroundColor: swatch}} />}
      <Text style={{flexShrink: 1, flexGrow: next || selected !== undefined ? 1 : 0, fontSize: 16,
        fontWeight: primary || !icon ? '600' : '500', textAlign: primary ? 'center' : 'left', color}}>
        {title}
      </Text>
      {selected !== undefined && (
        <View style={{width: 20, height: 20, borderRadius: 10, borderWidth: 2, alignItems: 'center',
          justifyContent: 'center', borderColor: selected ? c.accent : c.secondary}}>
          {selected && <View style={{width: 10, height: 10, borderRadius: 5, backgroundColor: c.accent}} />}
        </View>
      )}
      {next && <Icon name="next" size={18} color={c.secondary} />}
    </Pressable>
  );
}
