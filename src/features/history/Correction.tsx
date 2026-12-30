import React, {useContext} from 'react';
import {Modal, ScrollView, Text, View} from 'react-native';
import type {Preview, Summary} from '../../data/chains';
import {Action} from '../../shared/Action';
import {Colors} from '../../shared/theme';
import {interval, tr} from '../../shared/tr';

function Ranges({title, stats}: {title: string; stats: Summary}) {
  const c = useContext(Colors);
  return (
    <View style={{gap: 6, borderTopWidth: 1, borderColor: c.line, paddingTop: 16}}>
      <Text style={{color: c.secondary, fontSize: 16}}>{title}</Text>
      {stats.periods.length === 0 && <Text style={{color: c.ink, fontSize: 16}}>{tr.noRun}</Text>}
      {stats.periods.map(p => (
        <Text key={p.start} style={{color: c.ink, fontSize: 17, fontWeight: '600'}}>
          {interval(p.start, p.end)} · {p.length} {tr.day}
        </Text>
      ))}
      <Text style={{color: c.accent, fontSize: 16}}>
        {tr.current} {stats.current} · {tr.longest} {stats.longest}
      </Text>
    </View>
  );
}

type Props = {value: Preview; busy: boolean; cancel: () => void; confirm: () => void};

export function Correction({value, busy, cancel, confirm}: Props) {
  const c = useContext(Colors);
  return (
    <Modal transparent animationType="fade" onRequestClose={() => !busy && cancel()}>
      <View style={{flex: 1, backgroundColor: '#0006', justifyContent: 'flex-end'}}>
        <ScrollView style={{backgroundColor: c.surface, flexGrow: 0, maxHeight: '95%',
          borderTopLeftRadius: 24, borderTopRightRadius: 24}}
          contentContainerStyle={{padding: 24, gap: 18}}>
          <Text accessibilityRole="header" style={{color: c.ink, fontSize: 24, fontWeight: '600'}}>
            {interval(value.date, value.date)} · {value.completed ? tr.addMark : tr.removeMark}
          </Text>
          <Ranges title={tr.before} stats={value.before} />
          <Ranges title={tr.after} stats={value.after} />
          <Text style={{color: c.secondary, fontSize: 15}}>{tr.preserve}</Text>
          <Action primary title={tr.confirm} disabled={busy} onPress={confirm} />
          <Action title={tr.cancel} disabled={busy} onPress={cancel} />
        </ScrollView>
      </View>
    </Modal>
  );
}
