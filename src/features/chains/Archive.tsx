import React, {useContext} from 'react';
import {Text, View} from 'react-native';
import type {Archived} from '../../data/chains';
import {Action} from '../../shared/Action';
import {Colors} from '../../shared/theme';
import {interval, tr} from '../../shared/tr';

type Props = {
  items: Archived[];
  busy: boolean;
  restore: (item: Archived) => void;
  remove: (item: Archived) => void;
};

export function Archive({items, busy, restore, remove}: Props) {
  const c = useContext(Colors);
  const body = {fontSize: 16, color: c.secondary};
  return (
    <>
      <Text style={body}>{tr.archiveHint}</Text>
      {items.map(item => (
        <View key={item.id} style={{borderTopWidth: 1, borderColor: c.line, paddingTop: 16, gap: 8}}>
          <Text accessibilityRole="header" style={{fontSize: 22, fontWeight: '600', color: c.ink}}>
            {item.name}
          </Text>
          <Text style={body}>{tr.total} · {item.total}</Text>
          {item.last && <Text style={body}>{tr.last} · {interval(item.last, item.last)}</Text>}
          <View style={{flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 12}}>
            <Action title={tr.restore} disabled={busy} onPress={() => restore(item)} />
            <Action danger title={tr.remove} disabled={busy} onPress={() => remove(item)} />
          </View>
        </View>
      ))}
    </>
  );
}
