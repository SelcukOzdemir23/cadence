import React, {memo, useCallback, useContext, useEffect, useMemo, useRef, useState} from 'react';
import {FlatList, Pressable, ScrollView, Text, View, useWindowDimensions} from 'react-native';
import type {Chain, Snapshot} from '../../data/chains';
import {Action} from '../../shared/Action';
import {Icon, IconButton} from '../../shared/Icon';
import {Colors, palette, type Preferences} from '../../shared/theme';
import {label, tr} from '../../shared/tr';
import {DailySummary} from './Organization';
import {ChainRow} from './ChainRow';

type Destination = 'detail' | 'entry' | 'history' | 'mark';
type Props = {
  data: Snapshot;
  settings: Preferences;
  dark: boolean;
  busy: boolean;
  act: (chain: Chain, target: Destination) => void;
  create: () => void;
  recover: (page: 'archive' | 'backup') => void;
  organize: () => void;
  reveal: boolean;
  revealed: () => void;
};

const keyOf = (item: Chain) => item.id;

const Row = memo(function Row({chain, favorite, act, dark, accent, busy}: Pick<Props, 'dark' | 'act' | 'busy'> &
  {chain: Chain; favorite: boolean; accent: Preferences['accent']}) {
  return (
    <Colors.Provider value={palette(dark, accent)}>
      <ChainRow favorite={favorite} chain={chain} busy={busy} open={() => act(chain, 'detail')}
        mark={() => act(chain, 'mark')} history={() => act(chain, 'history')} edit={() => act(chain, 'entry')} />
    </Colors.Provider>
  );
});

export function Home({data, settings, dark, busy, act, create, recover, organize, reveal, revealed}: Props) {
  const c = useContext(Colors);
  const list = useRef<FlatList<Chain>>(null);
  const {width, fontScale} = useWindowDimensions();
  const tight = width < 360 || fontScale > 1.3;
  const empty = data.chains.length === 0;
  const archived = data.archived.length > 0;
  const [remaining, filter] = useState(false);
  const [last, remember] = useState<{id: string; date: string}>();
  const [category, choose] = useState('');
  const {organization} = settings;
  const groups = useMemo(() => [...new Set(data.chains.map(item =>
    organization['category:' + item.id]).filter(Boolean))], [data.chains, organization]);
  const current = groups.includes(category) && !reveal ? category : '';
  useEffect(() => {
    if (!current) choose('');
    if (reveal || empty) {filter(false); remember(undefined);}
  }, [current, reveal, empty]);
  const visible = useMemo(() => data.chains.filter(item =>
    !current || organization['category:' + item.id] === current).sort((a, b) =>
      Number(!!organization['favorite:' + b.id]) - Number(!!organization['favorite:' + a.id])),
    [current, data.chains, organization]);
  const tracked = useMemo(() => visible.filter(item => item.days[6].tracked).length, [visible]);
  const pending = useMemo(() => visible.filter(chain =>
    chain.days[6].tracked && !chain.days[6].completed), [visible]);
  const undo = remaining && last?.date === data.today &&
    visible.find(chain => chain.id === last.id && chain.days[6].completed);
  const handle = useCallback<Props['act']>((chain, target) => {
    if (remaining && target === 'mark') remember({id: chain.id, date: chain.days[6].date});
    act(chain, target);
  }, [remaining, act]);

  function switchView(value: boolean) {
    filter(value);
    remember(undefined);
    list.current?.scrollToOffset({offset: 0, animated: false});
  }

  const render = useCallback(({item}: {item: Chain}) => (
    <Row favorite={!!settings.organization['favorite:' + item.id]} chain={item} dark={dark} accent={settings.accents[item.id] ?? settings.accent}
      act={handle} busy={busy} />
  ), [handle, dark, settings, busy]);

  return (
    <View style={{flex: 1, width: '100%', maxWidth: 600, alignSelf: 'center', paddingHorizontal: tight ? 16 : 24}}>
      <View style={{flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 8, marginRight: -10}}>
        <Icon name="cadence" size={25} color={c.accent} />
        <Text style={{flex: 1, color: c.ink, fontFamily: 'serif', fontWeight: '700', fontSize: 23, letterSpacing: -0.9}}>Cadence</Text>
        {data.chains.length > 1 && <IconButton name="sort" title={tr.reorder} onPress={organize} />}
        {!empty && <IconButton name="plus" title={tr.newChain} onPress={create} />}
      </View>
      {empty ? (
        <View style={{flex: 1}}>
          <ScrollView contentContainerStyle={{flexGrow: 1, justifyContent: 'center', paddingBottom: 48}}>
            <View style={{gap: 20}}>
              <Text style={{fontSize: 16, color: c.secondary}}>{label(data.today)}</Text>
              <Text accessibilityRole="header" style={{color: c.ink, fontFamily: 'serif', fontSize: tight ? 32 : 42, letterSpacing: -1.2, fontWeight: '700'}}>
                {archived ? 'Bugün neye devam edeceksin?' : 'Her gün ne yapmak istiyorsun?'}
              </Text>
              <Text style={{fontSize: 18, lineHeight: 27, color: c.secondary, marginBottom: 12}}>
                {archived ? 'Arşivden bir zinciri geri getir veya yeni bir tane oluştur.' : 'Kitap okumak, yürümek, gitar çalmak… Her yaptığında o günü işaretle.'}
              </Text>
              <View style={{gap: 8}}>
                <Action primary icon="plus" title={archived ? tr.newChain : tr.first} onPress={create} />
                <Action icon={archived ? 'archive' : 'backup'} next
                  title={archived ? tr.archives + ' (' + data.archived.length + ')' : tr.fromBackup}
                  onPress={() => recover(archived ? 'archive' : 'backup')} />
              </View>
            </View>
          </ScrollView>
        </View>
      ) : (
        <>
          <FlatList ref={list} data={remaining && !reveal ? pending : visible} renderItem={render} keyExtractor={keyOf}
            initialNumToRender={5} windowSize={7} showsVerticalScrollIndicator={false}
            contentContainerStyle={{paddingBottom: 32}}
            onContentSizeChange={() => {
              if (!reveal) return;
              list.current?.scrollToEnd({animated: false});
              revealed();
            }}
            ItemSeparatorComponent={Separator}
            ListHeaderComponent={
              <View style={{paddingTop: 12}}>
                <Text accessibilityRole="header" style={{fontFamily: 'serif', fontSize: tight ? 28 : 36,
                  marginBottom: 10, fontWeight: '700', letterSpacing: -1.2, color: c.ink}}>{label(data.today)}</Text>
                <DailySummary key={current} done={tracked - pending.length} total={tracked} />
                {groups.length > 0 && (
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap: 20}}>
                    {['', ...groups].map(group => (
                      <Pressable key={group} accessibilityRole="button" accessibilityLabel={group ? 'Kategori, ' + group : 'Tüm kategoriler'} accessibilityState={{selected: group === current}}
                        onPress={() => {choose(group); switchView(remaining);}}
                        style={{flexDirection: 'row', alignItems: 'center', gap: 5, minHeight: 48, minWidth: 48, justifyContent: 'center'}}>
                        {group === current && <Icon name="check" size={15} color={c.accent} />}
                        <Text style={{fontSize: 16, color: group === current ? c.accent : c.secondary,
                          fontWeight: group === current ? '700' : '400'}}>{group || 'Tüm kategoriler'}</Text>
                      </Pressable>
                    ))}
                  </ScrollView>
                )}
                <View style={{flexDirection: 'row', flexWrap: 'wrap', columnGap: 24, borderBottomWidth: 1, borderColor: c.line}}>
                  {[false, true].map(value => {
                    const selected = remaining === value;
                    return (
                      <Pressable key={String(value)} onPress={() => switchView(value)} accessibilityRole="tab"
                        accessibilityState={{selected}} style={{minHeight: 48, minWidth: 48, justifyContent: 'center', maxWidth: '100%',
                          borderBottomWidth: 3, borderColor: selected ? c.accent : 'transparent'}}>
                        <Text style={{color: selected ? c.accent : c.secondary, fontSize: 16, fontWeight: selected ? '700' : '400'}}>
                          {value ? 'Kalanlar  ' + pending.length : 'Tümü  ' + visible.length}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            }
            ListEmptyComponent={<Text accessibilityLiveRegion="polite" style={{paddingVertical: 24, fontSize: 18,
              color: c.secondary}}>{current ? current + ' kategorisinde bekleyen zincir yok.' : 'Bugün için bekleyen zincir yok.'}</Text>}
          />
          {undo && <View style={{borderTopWidth: 1, borderColor: c.line, paddingVertical: 6}}>
            <Text numberOfLines={1} accessibilityLiveRegion="polite" style={{color: c.ink, fontSize: 16}}>
              {undo.name} · {tr.done}
            </Text>
            <Action icon="undo" title={tr.undo} disabled={busy} onPress={() => {
              remember(undefined);
              act(undo, 'mark');
            }} />
          </View>}
        </>
      )}
    </View>
  );
}

function Separator() {
  const c = useContext(Colors);
  return <View style={{height: 1, backgroundColor: c.line}} />;
}
