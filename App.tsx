import React, {useEffect, useRef, useState} from 'react';
import {AppState, Button, NativeModules, ScrollView, Text} from 'react-native';

type Day = {day: string; completed: boolean};
const store: {
  read(): Promise<Day>;
  complete(displayedDay: string): Promise<Day>;
} = NativeModules.CadenceDay;

export default function App() {
  const [today, setToday] = useState<Day>();
  const [error, setError] = useState(false);
  const latest = useRef(0);

  async function refresh(day?: string) {
    const request = ++latest.current;
    try {
      const result = await (day ? store.complete(day) : store.read());
      if (request === latest.current) {
        setToday(result);
        setError(false);
      }
    } catch {
      if (request === latest.current) setError(true);
    }
  }

  useEffect(() => {
    refresh();
    const listener = AppState.addEventListener('change', state => {
      if (state === 'active') refresh();
    });
    return () => listener.remove();
  }, []);

  return (
    <ScrollView style={{backgroundColor: '#fcfcf7'}}
      contentContainerStyle={{padding: 28, paddingVertical: 80, gap: 20}}>
      <Text style={{color: '#006a56'}}>Cadence · Örnek zincir</Text>
      <Text accessibilityRole="header"
        style={{fontSize: 34, fontWeight: '600', color: '#182722'}}>
        Kitap oku
      </Text>
      <Text accessibilityLiveRegion="polite" style={{color: '#182722', fontSize: 18}}>
        {error ? 'Kayıt doğrulanamadı.' : today
          ? today.day + (today.completed ? ' · Tamamlandı' : ' · Henüz açık')
          : 'Yükleniyor…'}
      </Text>
      {error || (today && !today.completed) ? (
        <Button color="#006a56" title={error ? 'Tekrar oku' : 'Bugünü tamamla'}
          onPress={() => refresh(error ? undefined : today?.day)} />
      ) : null}
    </ScrollView>
  );
}
