import React, {useContext} from 'react';
import {Text, View} from 'react-native';
import {Colors, themes, accents, type Preferences} from './theme';
import {tr} from './tr';
import {Action} from './Action';

type Props = {value: Preferences; save: (next: Preferences) => void; busy: boolean};

export function Appearance({value, save, busy}: Props) {
  const c = useContext(Colors);
  return (
    <>
      <Text accessibilityRole="header" style={{color: c.ink, fontSize: 22}}>{tr.theme}</Text>
      <View accessibilityRole="radiogroup">
        {themes.map(theme => (
          <Action key={theme} title={tr[theme]} selected={theme === value.theme}
            disabled={busy} onPress={() => save({...value, theme})} />
        ))}
      </View>
      <Text accessibilityRole="header" style={{color: c.ink, fontSize: 22}}>
        {tr.accent} · {tr.title}
      </Text>
      <View accessibilityRole="radiogroup">
        {accents.map(accent => (
          <Action key={accent} title={tr[accent]} selected={accent === value.accent}
            disabled={busy} onPress={() => save({...value, accent})} />
        ))}
      </View>
    </>
  );
}
