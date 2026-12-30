import React, {memo, useCallback, useContext, useRef} from 'react';
import {FlatList, ScrollView, Text, View, useWindowDimensions} from 'react-native';
import type {Chain, Snapshot} from '../../data/chains';
import {Action} from '../../shared/Action';
import {Icon, IconButton} from '../../shared/Icon';
import {Colors, palette, type Preferences} from '../../shared/theme';
import {label, tr} from '../../shared/tr';
import {ChainRow} from './ChainRow';

type Destination = 'detail' | 'entry' | 'history' | 'mark';
type Props = {
  data: Snapshot;
  settings: Preferences;
  dark: boolean;
  busy: boolean;
  act: (chain: Chain, target: Destination) => void;
  create: () => void;
  configure: () => void;
  reveal: boolean;
  revealed: () => void;
};

const keyOf = (item: Chain) => item.id;

const Row = memo(function Row({chain, act, dark, accent, busy}: Pick<Props, 'dark' | 'act' | 'busy'> &
  {chain: Chain; accent: Preferences['accent']}) {
  return (
    <Colors.Provider value={palette(dark, accent)}>
      <ChainRow chain={chain} busy={busy} open={() => act(chain, 'detail')}
        mark={() => act(chain, 'mark')} history={() => act(chain, 'history')} edit={() => act(chain, 'entry')} />
    </Colors.Provider>
  );
});

export function Home({data, settings, dark, busy, act, create, configure, reveal, revealed}: Props) {
  const c = useContext(Colors);
  const list = useRef<FlatList<Chain>>(null);
  const {width, fontScale} = useWindowDimensions();
  const tight = width < 360 || fontScale > 1.3;
  const empty = data.chains.length === 0;
  const archived = data.archived.length > 0;
  const render = useCallback(({item}: {item: Chain}) => (
    <Row chain={item} dark={dark} accent={settings.accents[item.id] ?? settings.accent}
      act={act} busy={busy} />
  ), [act, dark, settings, busy]);

  return (
    <View style={{flex: 1, width: '100%', maxWidth: 600, alignSelf: 'center', paddingHorizontal: tight ? 16 : 24}}>
      <View style={{flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 8, marginRight: -10}}>
        <Icon name="chain" size={25} color={c.accent} />
        <Text style={{flex: 1, color: c.ink, fontWeight: '700', fontSize: 21, letterSpacing: -0.6}}>Cadence</Text>
        <IconButton name="settings" title={tr.settings} onPress={configure} />
      </View>
      {empty ? (
        <View style={{flex: 1}}>
          <ScrollView contentContainerStyle={{flexGrow: 1, justifyContent: 'center', paddingBottom: 48}}>
            <View style={{gap: 20}}>
              <Text style={{fontSize: 16, color: c.secondary}}>{label(data.today)}</Text>
              <Text accessibilityRole="header" style={{color: c.ink, fontSize: tight ? 32 : 42, letterSpacing: -1.2, fontWeight: '700'}}>
                {archived ? 'Bugün neye devam edeceksin?' : 'Her gün ne yapmak istiyorsun?'}
              </Text>
              <Text style={{fontSize: 18, lineHeight: 27, color: c.secondary, marginBottom: 12}}>
                {archived ? 'Arşivdeki zincirlerine ayarlardan ulaşabilirsin.' : 'Bir şey seç. Yaptığın her günü işaretle ve zincirini büyüt.'}
              </Text>
              <Action primary icon="plus" title={archived ? tr.newChain : tr.first} onPress={create} />
            </View>
          </ScrollView>
        </View>
      ) : (
        <FlatList ref={list} data={data.chains} renderItem={render} keyExtractor={keyOf}
          initialNumToRender={5} windowSize={7} showsVerticalScrollIndicator={false}
          contentContainerStyle={{paddingBottom: 32}}
          onContentSizeChange={() => {
            if (!reveal) return;
            list.current?.scrollToEnd({animated: false});
            revealed();
          }}
          ItemSeparatorComponent={Separator}
          ListHeaderComponent={
            <View style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
              paddingTop: 12, paddingBottom: 22, borderBottomColor: c.line, borderBottomWidth: 1, gap: 12}}>
              <View style={{flex: 1, gap: 4}}>
                <Text accessibilityRole="header" style={{fontSize: tight ? 32 : 40, fontWeight: '700', letterSpacing: -1.2, color: c.ink}}>
                  {tr.today}
                </Text>
                <Text style={{fontSize: 16, color: c.secondary}}>{label(data.today)}</Text>
              </View>
              <View style={{backgroundColor: c.subtle, borderRadius: 16}}>
                <IconButton name="plus" title={tr.newChain} onPress={create} />
              </View>
            </View>
          } />
      )}
    </View>
  );
}

function Separator() {
  const c = useContext(Colors);
  return <View style={{height: 1, backgroundColor: c.line}} />;
}
