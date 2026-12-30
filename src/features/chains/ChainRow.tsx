import React, {useContext} from 'react';
import {Pressable, Text, View, useWindowDimensions} from 'react-native';
import type {Chain} from '../../data/chains';
import {Week} from '../../shared/Week';
import {Colors} from '../../shared/theme';
import {CheckIn} from './CheckIn';
import {Detail} from './Detail';
import {tr} from '../../shared/tr';

type Props = {edit: () => void; adjust: () => void; chain: Chain; open?: () => void; mark: () => void; busy: boolean};

export function ChainRow({chain, open, mark, busy, edit, adjust}: Props) {
  const c = useContext(Colors);
  const {width, fontScale} = useWindowDimensions();
  const narrow = width <= 320 || fontScale > 1.35;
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
      <CheckIn chain={chain} mark={mark} busy={busy} edit={edit} />
      {!open && <Detail chain={chain} edit={edit} adjust={adjust} />}
    </View>
  );
}
