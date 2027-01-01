import {symbols, type Chain, type SymbolName} from '../data/chains';
import React, {useContext} from 'react';
import {Pressable, Text, View, useColorScheme} from 'react-native';
import {Colors, themes, accents, palette, type Preferences} from './theme';
import {tr} from './tr';
import {Links} from './Week';
import {Icon} from './Icon';
import {Action} from './Action';

type Props = {choose: (icon: SymbolName | null) => void; chain?: Chain; value: Preferences; save: (next: Preferences) => void; busy: boolean};

export function Appearance({value, save, busy, chain, choose}: Props) {
  const chosen = chain ? value.accents[chain.id] : value.accent;
  function inherit() {
    if (!chain) return;
    const accents = {...value.accents};
    delete accents[chain.id];
    save({...value, accents});
  }
  const system = useColorScheme();
  const dark = value.theme === 'system' ? system === 'dark' : value.theme === 'dark';
  const c = useContext(Colors);
  return (
    <>
      {chain ? <View importantForAccessibility="no-hide-descendants">
        <Links days={chain.days} dated />
      </View> : (
        <>
          <Text accessibilityRole="header" style={{color: c.ink, fontSize: 22}}>{tr.theme}</Text>
          <View accessibilityRole="radiogroup">
            {themes.map(theme => (
              <Action key={theme} title={tr[theme]} selected={theme === value.theme}
                disabled={busy} onPress={() => save({...value, theme})} />
            ))}
          </View>
        </>
      )}
      {chain && <>
        <Text accessibilityRole="header" style={{color: c.ink, fontSize: 20}}>
          Simge · {chain.icon ? symbols[chain.icon] : 'Yok'}
        </Text>
        <View accessibilityRole="radiogroup" style={{flexDirection: 'row', flexWrap: 'wrap', gap: 6}}>
          {[null, ...Object.keys(symbols) as SymbolName[]].map(icon => {
            const selected = chain.icon === icon;
            return (
              <Pressable key={icon ?? 'none'} disabled={busy} accessibilityRole="radio"
                accessibilityLabel={icon ? symbols[icon] : 'Simge yok'} accessibilityState={{checked: selected}}
                onPress={() => choose(icon)}
                style={{width: 50, height: 50, borderRadius: 16, alignItems: 'center', justifyContent: 'center',
                  backgroundColor: selected ? c.accent : c.subtle}}>
                <Icon name={icon ?? 'clear'} color={selected ? c.surface : c.ink} />
              </Pressable>
            );
          })}
        </View>
      </>}
      <Text accessibilityRole="header" style={{color: c.ink, fontSize: 22}}>
        {chain ? chain.name + ' · ' + tr.accent : tr.defaultAccent}
      </Text>
      <View accessibilityRole="radiogroup">
        {chain && <Action title="Varsayılan rengi kullan" swatch={palette(dark, value.accent).accent}
          disabled={busy} selected={chosen === undefined} onPress={inherit} />}
        {accents.map(accent => (
          <Action key={accent} title={tr[accent]} swatch={palette(dark, accent).accent}
            selected={accent === chosen}
            disabled={busy} onPress={() => save(chain
              ? {...value, accents: {...value.accents, [chain.id]: accent}}
              : {...value, accent})} />
        ))}
      </View>
    </>
  );
}
