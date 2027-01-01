export const tr = {
  statistics: 'İstatistikler', previousYear: 'Önceki yıl', nextYear: 'Sonraki yıl',
  reorder: 'Zincirleri sırala',
  settings: 'Ayarlar',
  fromBackup: 'Yedekten geri yükle',
  backup: 'Yedekleme',
  list: 'Zincirlerim', newChain: 'Yeni zincir', first: 'İlk zincirini oluştur', name: 'Zincir adı',
  unit: 'Birim', noUnit: 'Birimsiz', custom: 'Özel', invalidUnit: 'Bir birim adı yaz.',
  target: 'Günlük hedef (isteğe bağlı)', goal: 'Hedef', amount: 'Miktar', note: 'Not (isteğe bağlı)',
  invalidAmount: 'Sıfır veya pozitif bir sayı gir. Örneğin 2,5.',
  optionalGoal: 'Hedef sana yol gösterir. Günün tamamlandığına sen karar verirsin.',
  configure: 'Birim ve hedef ekle', adjust: 'Birim ve hedef', tomorrow: 'Yarın',
  tomorrowHint: 'Değişiklikler yarın başlar. Önceki kayıtların korunur.',
  editEntry: 'Gün kaydı', edit: 'Düzenle', saved: 'Kayıt güncellendi.',
  entryHint: 'Kaydetmek günün tamamlanma durumunu değiştirmez.',
  runs: 'Zincir dönemleri', timeline: 'Geçmiş', calendar: 'Takvim', dates: 'Liste', previousMonth: 'Önceki ay', nextMonth: 'Sonraki ay',
  broken: 'Zincir kırıldı', resume: 'Bugünden devam et', correct: 'İşareti düzelt',
  noRun: 'Bu aralıkta zincir yok', current: 'Güncel seri', confirm: 'Onayla',
  before: 'Şimdi', after: 'Düzeltmeden sonra', addMark: 'İşaret eklenecek', removeMark: 'İşaret kaldırılacak',
  preserve: 'Miktar ve not korunacak.', reviewAgain: 'Kayıt güncellenemedi. Değişikliği yeniden incele.',
  options: 'Zincir seçenekleri', rename: 'Adını değiştir', save: 'Kaydet',
  archive: 'Arşivle', archives: 'Arşiv', restore: 'Arşivden çıkar', remove: 'Zinciri sil',
  archiveHint: 'Arşivde geçmişin korunur. Bu sürede boş kalan günler zinciri kırar.',
  last: 'Son kayıt', total: 'Tamamlanan gün', noActive: 'Yeni zincir oluştur',
  failed: 'İşlem tamamlanamadı. Tekrar dene.',
  detail: 'Zincir ayrıntısını aç', appearance: 'Görünüm', back: 'Geri',
  theme: 'Tema', system: 'Sistem', light: 'Açık', dark: 'Koyu',
  accent: 'Zincir rengi', pine: 'Çam', clay: 'Kil', iris: 'İris',
  pin: 'Açılışta bu zinciri göster', reset: 'Açılışta listeyi göster',
  pinned: 'Uygulama bu zincirle açılacak.', cleared: 'Uygulama listeyle açılacak.',
  week: 'Hafta', lastWeek: 'Son yedi gün', weekEmpty: 'İlk zincirini oluşturduğunda haftalık takibini burada görebilirsin.',
  today: 'Bugün', open: 'Henüz tamamlanmadı', done: 'Tamamlandı',
  history: 'Son zincirler', defaultAccent: 'Varsayılan zincir rengi',
  complete: 'Tamamla', empty: 'Takip başlamadı', missed: 'Kaçırıldı', undo: 'Geri al', day: 'gün', longest: 'Rekor', cancel: 'Vazgeç', create: 'Oluştur', invalid: 'Zincir adı 1–80 karakter olmalı.', example: 'Örneğin Kitap oku', createError: 'Zincir kaydedilemedi.', recent: 'Son yedi gün',
  loading: 'Yükleniyor…', retry: 'Tekrar dene', error: 'Kayıt doğrulanamadı.',
  preferenceError: 'Tercih kaydedilemedi.',
};

const formatter = new Intl.DateTimeFormat('tr-TR', {
  day: 'numeric', month: 'long', weekday: 'long', timeZone: 'UTC',
});

export function label(date: string) {
  return formatter.format(new Date(date + 'T12:00:00Z'));
}

const historyDate = new Intl.DateTimeFormat('tr-TR', {
  day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
});

export function interval(start: string, end: string) {
  const from = historyDate.format(new Date(start + 'T12:00:00Z'));
  if (start === end) return from;
  const to = historyDate.format(new Date(end + 'T12:00:00Z'));
  return (start.slice(0, 7) === end.slice(0, 7) ? Number(start.slice(-2)) : from) + ' – ' + to;
}
