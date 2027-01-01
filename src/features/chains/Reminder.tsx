import React, {useContext, useState} from 'react';
import {Linking, PermissionsAndroid, Platform, Text, View} from 'react-native';
import {store, type Chain} from '../../data/chains';
import {Action} from '../../shared/Action';
import {Colors} from '../../shared/theme';
import {tr} from '../../shared/tr';

type Props = {dark: boolean; chain: Chain; allowed: boolean; refresh: () => Promise<void>};

export function Reminder({chain, allowed, refresh, dark}: Props) {
  const c = useContext(Colors);
  const [busy, setBusy] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [error, setError] = useState(false);
  const time = chain.reminder;
  async function update(remove = false) {
    if (busy) return;
    setBusy(true);
    setError(false);
    try {
      const next = remove ? null : await store.pickTime(time ?? '20:00', dark);
      if (!remove && !next) return;
      if (next && Platform.OS === 'android' && Platform.Version >= 33) {
        const result = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS);
        if (result !== PermissionsAndroid.RESULTS.GRANTED) {
          setBlocked(true);
          return;
        }
      }
      if (next && !(await store.notificationsEnabled())) {
        setBlocked(true);
        return;
      }
      await store.setReminder(chain.id, next);
      setBlocked(false);
      await refresh();
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }
  return (
    <View style={{borderTopWidth: 1, borderColor: c.line, paddingTop: 6, gap: 4}}>
      <Action icon="bell" next title={time ? 'Her gün · ' + time : 'Hatırlatma ekle'}
        disabled={busy} onPress={() => update()} />
      <Text style={{fontSize: 15, color: c.secondary}}>
        {time ? 'Bugünü tamamladıysan bildirim gelmez. Android bildirimi geciktirebilir.'
          : 'Seçtiğin saatte yalnızca bu cihazda hatırlatılır.'}
      </Text>
      {!allowed && (blocked || !!time) && <>
        <Text accessibilityRole="alert" style={{fontSize: 16, color: c.ink}}>Bildirimler kapalı.</Text>
        <Action title="Uygulama ayarlarını aç" onPress={() => Linking.openSettings().catch(() => setError(true))} />
      </>}
      {time && <Action title="Hatırlatmayı kapat" disabled={busy} onPress={() => update(true)} />}
      {error && <Text accessibilityRole="alert" style={{fontSize: 16, color: c.danger}}>{tr.failed}</Text>}
    </View>
  );
}
