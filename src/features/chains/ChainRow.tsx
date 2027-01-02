import React, {useContext} from 'react';
import {Pressable, Text, View, useWindowDimensions} from 'react-native';
import type {Chain} from '../../data/chains';
import {Resume} from '../history/Resume';
import {Week} from '../../shared/Week';
import {Icon} from '../../shared/Icon';
import {Colors} from '../../shared/theme';
import {CheckIn} from './CheckIn';
import {Detail} from './Detail';
import {tr} from '../../shared/tr';

type Props = {favorite?: boolean; history: () => void; edit: () => void; chain: Chain; mark: () => void; busy: boolean} &
  ({open: () => void; stats?: never} | {open?: never; stats: () => void});

export function ChainRow({chain, favorite, open, mark, busy, edit, history, stats}: Props) {
  const c = useContext(Colors);
  const {width, fontScale} = useWindowDimensions();
  const narrow = width <= 320 || fontScale > 1.35;
  const broken = chain.current === 0 && chain.periods.length > 0 && chain.days[6].tracked;
  const count = broken ? 'Ara verildi' : chain.current + ' ' + tr.day;
  return (
    <View style={{paddingTop: open ? 10 : 0, paddingBottom: open ? 12 : 20, gap: open ? 2 : 6}}>
      {open ? (
        <Pressable accessibilityRole="button" accessibilityHint={tr.detail}
          accessibilityLabel={chain.name + (favorite ? ', Favori, ' : ', ') + count} onPress={open}
          style={({pressed}) => ({minHeight: 48, flexDirection: narrow ? 'column' : 'row',
            alignItems: narrow ? 'flex-start' : 'center', gap: 6, opacity: pressed ? 0.6 : 1})}>
          <View style={{flexDirection: 'row', alignItems: 'center', gap: 4, flexGrow: 1, flexShrink: 1}}>
            {favorite && <Icon name="star" size={17} color={c.accent} />}
            {chain.icon && <Icon name={chain.icon} color={c.accent} />}
            <Text style={{fontSize: 22, letterSpacing: -0.45, flexShrink: 1, fontWeight: '700', color: c.ink}}>
              {chain.name}
            </Text>
            <Icon name="next" size={16} color={c.secondary} />
          </View>
          <Text style={{fontSize: 16, fontVariant: ['tabular-nums'], fontWeight: '600', color: c.accent}}>{count}</Text>
        </Pressable>
      ) : (
        <View style={{flexDirection: narrow ? 'column' : 'row', flexWrap: 'wrap', alignItems: narrow ? 'flex-start' : 'baseline',
          justifyContent: 'space-between', marginBottom: 12}}>
          <Text style={{color: c.accent, fontFamily: 'serif', fontSize: narrow ? 40 : 64, letterSpacing: -1.5, fontWeight: '600'}}>
            {chain.current}<Text style={{fontSize: 28, letterSpacing: -0.5}}> {tr.day}</Text>
          </Text>
          <Text style={{fontSize: 16, color: c.secondary}}>{tr.longest} · {chain.longest} {tr.day}</Text>
        </View>
      )}
      <Week compact={!!open} name={chain.name} days={chain.days} onPress={history} />
      {!open && broken
        ? <Resume chain={chain} mark={mark} busy={busy} />
        : <CheckIn chain={chain} mark={mark} busy={busy} edit={edit} />}
      {!open && <Detail stats={stats} chain={chain} edit={broken ? edit : undefined} history={history} />}
    </View>
  );
}
