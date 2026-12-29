export const tr = {
  list: 'Zincirlerim', sample: 'Örnek zincir', title: 'Kitap oku',
  detail: 'Zincir ayrıntısını aç', appearance: 'Görünüm', back: 'Geri',
  theme: 'Tema', system: 'Sistem', light: 'Açık', dark: 'Koyu',
  accent: 'Zincir rengi', pine: 'Çam', clay: 'Kil', iris: 'İris',
  pin: 'Açılışta bu zinciri göster', reset: 'Açılışta listeyi göster',
  pinned: 'Uygulama bu zincirle açılacak.', cleared: 'Uygulama listeyle açılacak.',
  today: 'Bugün', open: 'Henüz tamamlanmadı', done: 'Tamamlandı',
  complete: 'Bugünü tamamla', empty: 'Kayıt yok', recent: 'Son yedi gün',
  loading: 'Yükleniyor…', retry: 'Tekrar dene', error: 'Kayıt doğrulanamadı.',
  preferenceError: 'Tercih kaydedilemedi.',
};

const formatter = new Intl.DateTimeFormat('tr-TR', {
  day: 'numeric', month: 'long', weekday: 'long', timeZone: 'UTC',
});

export function label(date: string) {
  return formatter.format(new Date(date + 'T12:00:00Z'));
}
