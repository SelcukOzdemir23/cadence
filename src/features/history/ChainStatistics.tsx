import React, {useContext, useEffect, useState} from 'react';
import {Modal, Pressable, ScrollView, Text, View, useWindowDimensions} from 'react-native';
import Svg, {Circle, Rect} from 'react-native-svg';
import {store, type Chain, type Counts, type MonthStats, type Statistics} from '../../data/chains';
import {Action} from '../../shared/Action';
import {IconButton} from '../../shared/Icon';
import {Colors} from '../../shared/theme';
import {tr} from '../../shared/tr';
import {localized} from '../chains/Quantity';

const months = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
  'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];

function rate(period: Counts) {
  if (!period.tracked) return '—';
  const percentage = 100 * period.completed / period.tracked;
  const rounded = Math.round(percentage);
  const nearLimit = (rounded === 0 || rounded === 100) && percentage !== rounded;
  return '%' + localized(percentage.toFixed(nearLimit ? 1 : 0));
}

function formatAmount(amount: string) {
  const [integer, fraction] = amount.split('.');
  const groups = [];
  for (let end = integer.length; end > 0; end -= 3) {
    groups.push(integer.slice(Math.max(0, end - 3), end));
  }
  return groups.reverse().join('.') + (fraction ? ',' + fraction : '');
}

function Summary({title, period}: {title: string; period: Counts}) {
  const c = useContext(Colors);
  return (
    <View style={{gap: 7, paddingVertical: 12, borderTopWidth: 1, borderColor: c.line}}>
      <Text accessibilityRole="header" style={{fontSize: 17, color: c.secondary}}>{title}</Text>
      <View style={{flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', columnGap: 12}}>
        <Text style={{fontSize: 30, fontFamily: 'serif', fontWeight: '700', color: c.accent}}>
          {rate(period)}
        </Text>
        <Text style={{fontSize: 17, color: c.ink}}>{period.completed} / {period.tracked} gün</Text>
      </View>
      {period.totals.map(({unit, amount}) => (
        <Text key={JSON.stringify(unit)} style={{fontSize: 17, color: c.ink, fontWeight: '500'}}>
          {formatAmount(amount)} {unit ?? '(birimsiz)'}
        </Text>
      ))}
    </View>
  );
}

function MonthMap({month}: {month: MonthStats}) {
  const c = useContext(Colors);
  return (
    <Svg viewBox="0 0 84 72" width="100%" height={78} accessible={false}>
      {month.states.split('').map((state, i) => {
        const cell = i + month.offset;
        const x = (cell % 7) * 12 + 6;
        const y = Math.floor(cell / 7) * 12 + 6;
        if (state === 'c') return <Rect key={i} x={x - 5} y={y - 5} width={10} height={10}
          rx={3} fill={c.accent} />;
        if (state === 'o') return <Circle key={i} cx={x} cy={y} r={4} fill="none" stroke={c.accent} strokeWidth={2} />;
        return <Circle key={i} cx={x} cy={y} r={state === 'm' ? 3 : 1.5}
          fill={state === 'm' ? c.secondary : c.line} />;
      })}
    </Svg>
  );
}

type Props = {chain: Chain; today: string};

export function ChainStatistics({chain, today}: Props) {
  const c = useContext(Colors);
  const {fontScale, width} = useWindowDimensions();
  const first = Number(chain.start.slice(0, 4));
  const last = Number(today.slice(0, 4));
  const [year, selectYear] = useState(last);
  const [selected, selectMonth] = useState<number>();
  const [stats, setStats] = useState<Statistics>();
  const [failed, setFailed] = useState(false);
  const [revision, reload] = useState(0);
  const body = {fontSize: 16, color: c.secondary};

  useEffect(() => {
    let current = true;
    setFailed(false);
    setStats(undefined);
    if (year > last) {selectYear(last); return;}
    if (chain.start > today) return;
    store.statistics(chain.id, year).then(result => {
      if (current) setStats(result);
    }).catch(() => {if (current) setFailed(true);});
    return () => {current = false;};
  }, [chain, today, year, last, revision]);

  if (chain.start > today) return <Text style={body}>{tr.empty}</Text>;
  if (failed) return <>
    <Text accessibilityRole="alert" style={body}>{tr.error}</Text>
    <Action title={tr.retry} onPress={() => reload(n => n + 1)} />
  </>;
  if (!stats) return <Text style={body}>{tr.loading}</Text>;

  const month = Number(today.slice(5, 7)) - 1;
  const close = () => selectMonth(undefined);
  const large = width / fontScale < 300;
  return (
    <>
      <Summary title={tr.lastWeek} period={stats.week} />
      {year === last && <Summary title={months[month] + ' · Bu ay'} period={stats.months[month]} />}
      <View style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'}}>
        {year > first ? <IconButton name="previous" title={tr.previousYear} onPress={() => selectYear(year - 1)} />
          : <View style={{width: 48}} />}
        <Text accessibilityRole="header" accessibilityLiveRegion="polite"
          style={{fontFamily: 'serif', fontWeight: '700', fontSize: 28, color: c.ink}}>{year}</Text>
        {year < last ? <IconButton name="next" title={tr.nextYear} onPress={() => selectYear(year + 1)} />
          : <View style={{width: 48}} />}
      </View>
      <Summary title="Yıl toplamı" period={stats.year} />
      <Text style={body}>Aylık toplamı görmek için bir ay seç.</Text>
      <View style={{flexDirection: 'row', flexWrap: 'wrap', rowGap: 14}}>
        {stats.months.map((item, index) => {
          const tracked = item.tracked > 0;
          const name = months[index];
          return (
            <Pressable key={name} disabled={!tracked} accessibilityRole="button"
              accessibilityState={{disabled: !tracked}}
              accessibilityLabel={name + (tracked ? ', ' + item.completed + ' / ' + item.tracked + ' gün, ' + rate(item) : ', takip dışı')}
              onPress={() => selectMonth(index)}
              style={({pressed}) => ({width: large ? '50%' : '33.33%', paddingVertical: 6, gap: 5,
                borderRadius: 12, backgroundColor: pressed ? c.subtle : 'transparent'})}>
              <Text style={{fontSize: 15, color: tracked ? c.ink : c.secondary, textAlign: 'center',
                fontWeight: tracked ? '600' : '400'}}>{name}</Text>
              <MonthMap month={item} />
              <Text style={{fontSize: 14, color: c.secondary, textAlign: 'center'}}>
                {tracked ? item.completed + ' / ' + item.tracked : '—'}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <View style={{flexDirection: 'row', flexWrap: 'wrap', gap: 14}}>
        {[tr.done, tr.missed, 'Bugün açık'].map((name, i) => (
          <View key={name} style={{flexDirection: 'row', alignItems: 'center', gap: 6}}>
            <View style={{width: i === 1 ? 7 : 12, height: i === 1 ? 7 : 12, borderRadius: i ? 6 : 3,
              borderColor: c.accent, borderWidth: i === 2 ? 2 : 0,
              backgroundColor: i === 0 ? c.accent : i === 1 ? c.secondary : 'transparent'}} />
            <Text style={{fontSize: 14, color: c.secondary}}>{name}</Text>
          </View>
        ))}
      </View>
      <Text style={body}>Hafta pazartesi başlar. Oranlar bugünü de kapsar. Miktarlar, günü tamamlamasan da toplama eklenir.</Text>
      {selected !== undefined && (
        <Modal transparent animationType="fade" onRequestClose={close}>
          <View style={{flex: 1, backgroundColor: '#0007', padding: 20, justifyContent: 'center'}}>
            <ScrollView style={{flexGrow: 0, backgroundColor: c.surface, borderRadius: 18}}
              contentContainerStyle={{padding: 20}}>
              <Summary title={months[selected] + ' ' + year} period={stats.months[selected]} />
              <Action primary title="Kapat" onPress={close} />
            </ScrollView>
          </View>
        </Modal>
      )}
    </>
  );
}
