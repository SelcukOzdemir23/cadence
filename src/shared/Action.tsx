import React, {useContext} from 'react';
import {Pressable, Text} from 'react-native';
import {Colors} from './theme';

type Props = {
  title: string;
  onPress: () => void;
  primary?: boolean;
  selected?: boolean;
  disabled?: boolean;
};

export function Action({title, onPress, primary, selected, disabled}: Props) {
  const c = useContext(Colors);
  return (
    <Pressable onPress={onPress} disabled={disabled}
      accessibilityLabel={title}
      accessibilityRole={selected === undefined ? 'button' : 'radio'}
      accessibilityState={{checked: selected, disabled}}
      style={({pressed}) => ({
        minHeight: 48, minWidth: 48, justifyContent: 'center',
        backgroundColor: primary ? c.accent : pressed ? c.line : 'transparent',
        opacity: pressed && primary ? 0.8 : 1, borderRadius: 8,
        paddingVertical: 12, paddingHorizontal: primary ? 16 : 0,
      })}>
      <Text style={{fontSize: 16, fontWeight: '600', textAlign: primary ? 'center' : 'left',
        color: primary ? c.surface : selected === false ? c.secondary : c.accent}}>
        {selected === undefined ? '' : selected ? '◉  ' : '○  '}{title}
      </Text>
    </Pressable>
  );
}
