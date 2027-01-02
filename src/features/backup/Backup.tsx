import React, {useContext, useEffect, useState} from 'react';
import {Alert, NativeModules, Text, View} from 'react-native';
import {Action} from '../../shared/Action';
import {Colors} from '../../shared/theme';
import {interval} from '../../shared/tr';

type Preview = {token: string; date: string; chains: number; records: number};
const documents: {
  chooseBackup(exporting: true): Promise<true | null>;
  chooseBackup(exporting: false): Promise<Preview | null>;
  restoreBackup(token: string): Promise<void>;
  discardBackup(): void;
} = NativeModules.CadenceDay;

const failures: Record<string, string> = {
  INVALID: 'Dosya okunamadı veya geçerli bir Cadence yedeği değil. Başka bir JSON dosyası seç.',
  VERSION: 'Bu yedek sürümü desteklenmiyor. Cadence v1, v2 veya v3 biçiminde bir dosya seç.',
  FILE: 'Dosyaya erişilemedi. Başka bir konum seç.',
  RESTORE: 'Yedek yüklenemedi. Mevcut kayıtların korundu.',
};

type Props = {restoreOnly: boolean; restored: () => void; busy: boolean; setBusy: (value: boolean) => void};

export function Backup({restoreOnly, restored, busy, setBusy}: Props) {
  const c = useContext(Colors);
  const [preview, show] = useState<Preview | null>(null);
  const [message, report] = useState('');
  const body = {color: c.secondary, fontSize: 16, lineHeight: 24};
  const title = {color: c.ink, fontSize: 22, fontWeight: '600' as const};
  useEffect(() => () => documents.discardBackup(), []);

  async function run(action: 'export' | 'open' | 'restore') {
    if (busy) return;
    report('');
    setBusy(true);
    try {
      if (action === 'export') {
        if (await documents.chooseBackup(true)) report('Yedek kaydedildi.');
      } else if (action === 'open') {
        show(await documents.chooseBackup(false));
      } else if (preview) {
        await documents.restoreBackup(preview.token);
        show(null);
        restored();
      }
    } catch (error) {
      if (action === 'restore') show(null);
      report(failures[(error as {code: string}).code] ?? failures.FILE);
    } finally {
      setBusy(false);
    }
  }

  function confirm() {
    Alert.alert('Mevcut veriler değiştirilsin mi?',
      'Tüm zincirlerin, günlük kayıtların ve ayarların bu yedekle değiştirilecek. Cihazdaki hatırlatmalar silinecek. Bu işlem geri alınamaz.', [
        {text: 'Vazgeç', style: 'cancel'},
        {text: 'Değiştir', onPress: () => run('restore')},
      ], {cancelable: true});
  }

  return <>
    {preview && <>
      <Text accessibilityRole="header" style={title}>{interval(preview.date, preview.date)}</Text>
      <Text style={{...title, color: c.accent}}>{preview.chains} zincir · {preview.records} günlük kayıt</Text>
      <Text style={body}>Yüklediğinde mevcut verilerin silinir ve yerini bu yedek alır. {!restoreOnly && 'Önce bir kopya kaydedebilirsin.'}</Text>
    </>}
    <Text style={body}>JSON dosyası, arşiv dahil tüm zincirlerini, kayıtlarını ve ayarlarını içerir. Notların şifresiz saklanır. Güvendiğin bir konum seç.</Text>
    {!restoreOnly && <Action primary={!preview} disabled={busy} title={preview ? 'Önce mevcut verileri yedekle' : 'Yedeği kaydet'}
      onPress={() => run('export')} />}
    <View style={{borderTopWidth: 1, borderColor: c.line, paddingTop: 16, gap: 12}}>
      {preview ? <>
        <Action primary disabled={busy} title="Yedeği geri yükle" onPress={confirm} />
        <Action disabled={busy} title="Vazgeç" onPress={() => {
          documents.discardBackup();
          show(null);
          report('');
        }} />
      </> : <>
        {!restoreOnly && <Text accessibilityRole="header" style={title}>Geri yükle</Text>}
        <Text style={body}>Dosyayı seçtikten sonra içeriğini kontrol edip onayını isteyeceğiz.</Text>
        <Action primary={restoreOnly} disabled={busy} title="Yedek seç" onPress={() => run('open')} />
      </>}
    </View>
    {(busy || message !== '') && <Text accessibilityLiveRegion="polite" style={{...body, color: c.ink}}>
      {busy ? 'İşleniyor…' : message}
    </Text>}
  </>;
}
