import React, {useContext} from 'react';
import {FlatList, Pressable, Text, View, useWindowDimensions} from 'react-native';
import type {Chain} from '../../data/chains';
import {Colors} from '../../shared/theme';
import {Icon} from '../../shared/Icon';
import {interval, label, tr} from '../../shared/tr';

type Props = {chains: Chain[]; open: (chain: Chain) => void};

export function WeekOverview({chains, open}: Props) {
  const c = useContext(Colors);
  const {width, fontScale} = useWindowDimensions();
  const large = width / fontScale < 270;
  const body = {fontSize: 16, color: c.secondary};

  const days = chains[0]?.days;
  return (
    <FlatList data={chains} keyExtractor={chain => chain.id}
      style={{position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, backgroundColor: c.surface}}
      contentContainerStyle={{maxWidth: 600, width: '100%', alignSelf: 'center',
        paddingHorizontal: width < 360 ? 16 : 24, paddingTop: 32, paddingBottom: 24}}
      ListHeaderComponent={<View style={{gap: 12, paddingBottom: 12}}>
        <Text accessibilityRole="header" style={{color: c.ink, fontFamily: 'serif', fontWeight: '700',
          letterSpacing: -0.9, fontSize: width <= 320 || fontScale > 1.35 ? 28 : 36}}>{tr.lastWeek}</Text>
        {days && <>
          <Text style={body}>{interval(days[0].date, days[6].date)}</Text>
          <Text style={{fontSize: 16, fontWeight: '600', color: c.ink}}>Günlük tamamlanan zincir sayısı</Text>
          <View style={{flexDirection: large ? 'column' : 'row', gap: 8, paddingVertical: 8}}>
            {days.map(({date}, i) => {
              const count = chains.filter(chain => chain.days[i].completed).length;
              const total = chains.filter(chain => chain.days[i].tracked).length;
              const summary = total ? count + ' / ' + total : tr.empty;
              const color = i === 6 ? c.accent : c.ink;
              return (
                <View key={date} accessible accessibilityLabel={label(date) + ', ' + summary}
                  style={large ? {paddingVertical: 4} : {flex: 1, alignItems: 'center', gap: 8}}>
                  <Text style={{fontSize: 16, color, fontWeight: '600'}}>
                    {large ? label(date) : total ? count : '–'}
                  </Text>
                  {large ? <Text style={body}>{summary}</Text> : (
                    <>
                      <View style={{height: 94, width: 16, borderRadius: 8, backgroundColor: c.subtle,
                        overflow: 'hidden', justifyContent: 'flex-end'}}>
                        <View style={{backgroundColor: c.accent, borderRadius: 8,
                          height: total ? `${100 * count / chains.length}%` : 0}} />
                      </View>
                      <Text style={{fontSize: 14, color, fontWeight: i === 6 ? '700' : '400'}}>
                        {Number(date.slice(-2))}
                      </Text>
                    </>
                  )}
                </View>
              );
            })}
          </View>
          <Text accessibilityRole="header" style={{color: c.ink, fontSize: 21, fontWeight: '600'}}>{tr.list}</Text>
        </>}
      </View>}
      ListEmptyComponent={<Text style={body}>{tr.weekEmpty}</Text>}
      renderItem={({item: chain}) => {
        const completed = chain.days.filter(day => day.completed).length;
        const tracked = chain.days.filter(day => day.tracked).length;
        return (
          <Pressable accessibilityRole="button" accessibilityHint={tr.timeline}
            onPress={() => open(chain)} style={({pressed}) => ({minHeight: 54, borderTopWidth: 1,
              borderColor: c.line, flexDirection: 'row', alignItems: 'center', gap: 8,
              paddingVertical: 8, backgroundColor: pressed ? c.subtle : 'transparent'})}>
            {chain.icon && <Icon name={chain.icon} color={c.accent} />}
            <View style={{flex: 1, flexDirection: large ? 'column' : 'row', gap: 6}}>
              <Text style={{color: c.ink, fontSize: 18, flexGrow: 1, flexShrink: 1}}>{chain.name}</Text>
              <Text style={body}>{tracked ? completed + ' / ' + tracked + ' gün' : tr.empty}</Text>
            </View>
            <Icon name="next" size={18} color={c.secondary} />
          </Pressable>
        );
      }}
    />
  );
}
