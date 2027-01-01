import React, {useContext, useEffect, useRef, useState} from 'react';
import {AccessibilityInfo, PanResponder, ScrollView, Text, View, useWindowDimensions} from 'react-native';
import type {Chain} from '../../data/chains';
import {Action} from '../../shared/Action';
import {Icon, IconButton} from '../../shared/Icon';
import {Colors} from '../../shared/theme';
import {tr} from '../../shared/tr';

type Props = {
  chains: Chain[];
  close: () => void;
  save: (ids: string[]) => Promise<void>;
};

type Drag = {from: number; to: number; offset: number};

function Grip({start, move, end}: {
  start: () => void; move: (distance: number) => void; end: (cancel: boolean) => void;
}) {
  const callbacks = useRef({start, move, end});
  callbacks.current = {start, move, end};
  const [responder] = useState(() => PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderGrant: () => callbacks.current.start(),
    onPanResponderMove: (_, gesture) => callbacks.current.move(gesture.dy),
    onPanResponderRelease: () => callbacks.current.end(false),
    onPanResponderTerminate: () => callbacks.current.end(true),
    onPanResponderTerminationRequest: () => false,
  }));
  return (
    <View {...responder.panHandlers} style={{width: 48, height: 52, justifyContent: 'center', alignItems: 'center'}}>
      <Icon name="grip" />
    </View>
  );
}

export function OrderEditor({chains, close, save}: Props) {
  const c = useContext(Colors);
  const {fontScale} = useWindowDimensions();
  const height = Math.max(68, Math.ceil(48 * fontScale + 16));
  const [items, setItems] = useState(chains);
  const [drag, setDrag] = useState<Drag>();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const list = useRef<ScrollView>(null);
  const viewport = useRef(0);
  const scroll = useRef(0);
  const origin = useRef(0);
  const distance = useRef(0);
  const current = useRef<Drag | undefined>(undefined);
  const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  useEffect(() => () => clearInterval(timer.current), []);

  function move(from: number, to: number) {
    if (from === to || busy) return;
    const next = items.slice();
    next.splice(to, 0, ...next.splice(from, 1));
    setItems(next);
    AccessibilityInfo.announceForAccessibility(next[to].name + ', ' + (to + 1) + ' / ' + next.length);
  }

  function update(dy: number) {
    const active = current.current;
    if (!active) return;
    distance.current = dy;
    const y = active.from * height + dy + scroll.current - origin.current;
    const top = Math.max(0, Math.min(y, (items.length - 1) * height));
    current.current = {from: active.from, to: Math.round(top / height), offset: top - active.from * height};
    setDrag(current.current);
  }

  function start(from: number) {
    if (busy || current.current) return;
    origin.current = scroll.current;
    current.current = {from, to: from, offset: 0};
    update(0);
    timer.current = setInterval(() => {
      const y = (from + 0.5) * height + distance.current - origin.current;
      const step = y < 38 ? -9 : y > viewport.current - 38 ? 9 : 0;
      if (!step || Math.abs(distance.current) < 8) return;
      scroll.current = Math.max(0, Math.min(scroll.current + step, items.length * height - viewport.current));
      list.current?.scrollTo({y: scroll.current, animated: false});
      update(distance.current);
    }, 24);
  }

  function end(cancel: boolean) {
    clearInterval(timer.current);
    const active = current.current;
    current.current = undefined;
    setDrag(undefined);
    if (active && !cancel) move(active.from, active.to);
  }

  function offset(index: number) {
    if (!drag) return 0;
    if (index === drag.from) return drag.offset;
    if (index > drag.from && index <= drag.to) return -height;
    if (index < drag.from && index >= drag.to) return height;
    return 0;
  }

  async function submit() {
    setBusy(true);
    try {
      await save(items.map(item => item.id));
    } catch {
      setFailed(true);
      setBusy(false);
    }
  }

  return (
    <View style={{position: 'absolute', inset: 0, backgroundColor: c.surface}}>
      <View style={{flex: 1, width: '100%', maxWidth: 600, alignSelf: 'center', padding: 12, gap: 8}}>
        <View style={{flexDirection: 'row', alignItems: 'center'}}>
          <IconButton name="back" title={tr.cancel} onPress={close} />
          <Text accessibilityRole="header" style={{fontFamily: 'serif', fontWeight: '700', fontSize: 24,
            flexShrink: 1, color: c.ink}}>{tr.reorder}</Text>
        </View>
        <Text style={{fontSize: 15, color: c.secondary}}>Soldaki tutamacı sürükle veya okları kullan.</Text>
        <ScrollView ref={list} scrollEnabled={!drag} removeClippedSubviews={false}
          onLayout={e => {viewport.current = e.nativeEvent.layout.height;}}
          onScroll={e => {scroll.current = e.nativeEvent.contentOffset.y;}} scrollEventThrottle={16}>
          {items.map((item, index) => (
            <View key={item.id} style={{height, flexDirection: 'row', alignItems: 'center',
              transform: [{translateY: offset(index)}], zIndex: drag?.from === index ? 1 : 0,
              backgroundColor: drag?.from === index ? c.subtle : c.surface,
              borderBottomWidth: 1, borderColor: c.line}}>
              <Grip start={() => start(index)} move={update} end={end} />
              <Text numberOfLines={2} style={{flex: 1, fontSize: 17, color: c.ink}}>{item.name}</Text>
              {index > 0 ? <IconButton name="up" title={item.name + ' yukarı taşı'}
                onPress={() => move(index, index - 1)} /> : <View style={{width: 48}} />}
              {index < items.length - 1 ? <IconButton name="down" title={item.name + ' aşağı taşı'}
                onPress={() => move(index, index + 1)} /> : <View style={{width: 48}} />}
            </View>
          ))}
        </ScrollView>
        {failed && <Text accessibilityRole="alert" style={{color: c.danger}}>{tr.failed}</Text>}
        <Action title={tr.save} primary onPress={submit} disabled={busy || !!drag} />
      </View>
    </View>
  );
}
