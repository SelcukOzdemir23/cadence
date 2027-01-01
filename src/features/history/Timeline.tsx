import React, {useContext, useEffect, useState} from 'react';
import {Pressable, Text, View, useWindowDimensions} from 'react-native';
import {store, type Chain, type History, type Preview} from '../../data/chains';
import {Action} from '../../shared/Action';
import {IconButton} from '../../shared/Icon';
import {Colors} from '../../shared/theme';
import {interval, label, tr} from '../../shared/tr';
import {localized} from '../chains/Quantity';
import {Correction} from './Correction';

const monthFormat = new Intl.DateTimeFormat('tr-TR', {
  month: 'long', year: 'numeric', timeZone: 'UTC',
});
const monthOf = (date: string) => date.slice(0, 7);
const asDate = (month: string) => new Date(month + '-01T00:00:00Z');
function shift(month: string, delta: number) {
  const date = asDate(month);
  date.setUTCMonth(date.getUTCMonth() + delta);
  return monthOf(date.toISOString());
}

type Props = {chain: Chain; today: string; refresh: () => Promise<void>; edit: () => void};

export function Timeline({chain, today, refresh, edit}: Props) {
  const c = useContext(Colors);
  const {width, fontScale} = useWindowDimensions();
  const narrow = width < 360 || fontScale > 1.2;
  const [month, setMonth] = useState(monthOf(today));
  const [history, setHistory] = useState<History>();
  const [date, select] = useState(today);
  const [preview, review] = useState<Preview>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [revision, reload] = useState(0);
  const [list, showList] = useState(false);
  const vertical = narrow || list;
  const first = monthOf(chain.start);
  const last = monthOf(today);
  const text = {fontSize: 16, color: c.ink};

  useEffect(() => {
    let active = true;
    setHistory(undefined);
    if (month > last) {setMonth(last); return;}
    store.history(chain.id, month).then(data => {
      if (!active) return;
      if (!data.days.length) {setError(tr.empty); return;}
      setHistory(data);
      select(previous => data.days.some(d => d.date === previous)
        ? previous : data.days[data.days.length - 1].date);
    }).catch(() => {if (active) setError(tr.failed);});
    return () => {active = false;};
  }, [chain, month, revision, last]);

  async function change() {
    setBusy(true);
    setError('');
    try {
      if (preview) {
        await store.confirm(preview.token);
        review(undefined);
        await refresh();
      } else {
        review(await store.preview(chain.id, date));
      }
    } catch {
      review(undefined);
      setError(tr.reviewAgain);
      reload(value => value + 1);
    } finally {
      setBusy(false);
    }
  }

  const day = history?.days.find(item => item.date === date);
  const state = (key: string, done: boolean) => done ? tr.done : key === today ? tr.open : tr.missed;
  const offset = (asDate(month).getUTCDay() + 6) % 7;
  const columns = Array.from({length: offset + new Date(asDate(shift(month, 1)).getTime() - 1).getUTCDate()});
  const cells = vertical ? [...(history?.days ?? [])].reverse() : columns.map((_, index) =>
    history?.days.find(item => Number(item.date.slice(-2)) === index - offset + 1));

  const panel = (
    day && <View style={{gap: 10, borderTopWidth: 1, borderColor: c.line, paddingVertical: 16}}>
      <Text accessibilityLiveRegion="polite" style={{...text, fontWeight: '600'}}>
        {interval(date, date)} · {state(date, day.completed)}
      </Text>
      {(day.amount !== null || day.goal.target !== null) && <Text style={text}>
        {day.amount === null ? tr.goal : localized(day.amount)}
        {day.goal.target !== null ? (day.amount === null ? ' · ' : ' / ') + localized(day.goal.target) : ''}
        {day.goal.unit ? ' ' + day.goal.unit : ''}
      </Text>}
      {day.note && <Text selectable style={text}>{day.note}</Text>}
      <Action title={date === today ? tr.editEntry : tr.correct} disabled={busy}
        onPress={date === today ? edit : change} />
    </View>
  );

  return <>
    <View style={{flexDirection: 'row', alignItems: 'center', gap: 4}}>
      {month > first && <IconButton name="previous" title={tr.previousMonth} onPress={() => {setError(''); setMonth(shift(month, -1));}} />}
      <Text accessibilityRole="header" style={{...text, flex: 1, fontSize: 23, fontWeight: '600'}}>
        {monthFormat.format(asDate(month))}
      </Text>
      {month < last && <IconButton name="next" title={tr.nextMonth} onPress={() => {setError(''); setMonth(shift(month, 1));}} />}
    </View>
    <View style={{flexDirection: 'row', flexWrap: 'wrap', gap: 16, alignItems: 'center'}}>
      {history && <Text style={{...text, color: c.secondary, flexGrow: 1}}>
        {history.days.filter(d => d.completed).length} gün tamamlandı
      </Text>}
      {month !== last && <Action title={tr.today} onPress={() => {setError(''); setMonth(last); select(today);}} />}
      {!narrow && <Action title={list ? tr.calendar : tr.dates} onPress={() => showList(!list)} />}
    </View>
    {error !== '' && <Text accessibilityRole="alert" style={text}>{error}</Text>}
    {!history && (error ? <Action title={tr.retry} onPress={() => {setError(''); reload(n => n + 1);}} />
      : <Text style={text}>{tr.loading}</Text>)}
    {history && <View style={{flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: vertical ? 0 : -13}}>
      {!vertical && ['Pt','Sa','Ça','Pe','Cu','Ct','Pa'].map(name => (
        <Text key={name} style={{width: '14.2857%', color: c.secondary, textAlign: 'center',
          fontSize: 14, marginBottom: 8}}>{name}</Text>
      ))}
      {cells.map((item, index) => {
        const num = index - offset + 1;
        if (!item) return <View key={index} style={{width: '14.2857%', height: 52, justifyContent: 'center'}}>
          <Text style={{textAlign: 'center', color: c.secondary, opacity: 0.68}}>{num > 0 ? num : ''}</Text>
        </View>;
        const selected = item.date === date;
        const isToday = item.date === today;
        const description = (isToday ? tr.today + ', ' : '') + label(item.date) + ' · ' +
          state(item.date, item.completed);
        const ink = item.completed ? c.surface : c.ink;
        if (vertical) {
          return (
            <View key={item.date} style={{width: '100%'}}>
              <Pressable accessibilityRole="button" accessibilityState={{selected}}
                onPress={() => select(item.date)} style={{minHeight: 52, justifyContent: 'center'}}>
                <Text style={{...text, paddingVertical: 12, color: selected ? c.accent : c.ink,
                  fontWeight: selected ? '700' : '400'}}>{description}</Text>
              </Pressable>
              {selected && panel}
            </View>
          );
        }
        return (
          <Pressable key={item.date} accessibilityRole="button" accessibilityState={{selected}}
            accessibilityLabel={description} onPress={() => select(item.date)}
            style={{width: '14.2857%', minHeight: 52,
              alignItems: 'center', justifyContent: 'center'}}>
            {item.completed && index % 7 > 0 && cells[index - 1]?.completed &&
              <View style={{position: 'absolute', left: 0, width: '50%', height: 9, backgroundColor: c.accent}} />}
            {item.completed && index % 7 < 6 && cells[index + 1]?.completed &&
              <View style={{position: 'absolute', right: 0, width: '50%', height: 9, backgroundColor: c.accent}} />}
            <View style={{width: 44, backgroundColor: selected ? c.surface : 'transparent', height: 44, borderRadius: 22, alignItems: 'center',
                  justifyContent: 'center', borderWidth: 2, borderColor: selected ? c.accent : 'transparent'}}>
                  <View style={{width: 34, height: 34, borderRadius: 17, alignItems: 'center',
                    justifyContent: 'center', backgroundColor: item.completed ? c.accent : c.surface}}>
                    <Text style={{color: ink, fontSize: 14, fontWeight: '600'}}>{num}</Text>
                    {!item.completed && !isToday && <View style={{width: 8, height: 2, backgroundColor: c.secondary}} />}
                  </View>
                </View>
            {isToday && <View style={{position: 'absolute', bottom: 1, backgroundColor: c.accent, height: 2, width: 18}} />}
          </Pressable>
        );
      })}
    </View>}
    {!vertical && panel}
    {Boolean(history?.periods.length) && (
      <Text accessibilityRole="header" style={{...text, fontSize: 22, fontWeight: '600'}}>{tr.runs}</Text>
    )}
    {history?.periods.slice().reverse().map(period => (
      <Text key={period.start} style={{...text, paddingVertical: 8}}>
        {interval(period.start, period.end)} · {period.length} {tr.day}
      </Text>
    ))}
    {preview && <Correction value={preview} busy={busy} cancel={() => review(undefined)} confirm={change} />}
  </>;
}
