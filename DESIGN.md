# Cadence for Android

![List and pinned detail](specs/003-design-system/focus.svg)

## Reading a chain

Seven dates end with today. Join adjacent completed days with a solid line behind checked discs. A short dash in a small ring marks a missed date and stops the line. An empty ring means open. Underline today even when complete. Future dates in a date picker have only a disabled date label. Announce each selected date and state in full, including “Bugün” when applicable. Counts cover the entire run.

## Daily use

- First visit shows “İlk zincirini oluştur”. Focus “Zincir adı”, keep optional units and target collapsed and return to the created row. Keep invalid input and announce the reason inline.
- Read each row as name, count, date summary, progress, then action. For example “Kitap oku, 12 gün. Bugün 20 sayfa, hedef 50. Henüz tamamlanmadı.” Title opens detail. “Tamamla” changes only completion. Keep focus there, announce “13 gün, bugün tamamlandı” and offer “Geri al”. Undo restores 12 and keeps 20 pages. Keep completed rows in place even when all are done.
- Focus uses detail. Open its menu “Zincir seçenekleri” and select “Açılışta bu zinciri göster”. Announce the selection and return focus to the menu. “Zincirlerim” returns to the list in one tap. “Açılışta listeyi göster” resets the preference. See [entry contract](specs/003-design-system/contracts/navigation.md).
- The same menu offers rename, archive and delete. Archive preserves history, disables logging and returns focus to the list heading. For deletion ask “Kitap oku ve tüm geçmişi silinsin mi?” Focus “Vazgeç” initially. Restore focus to the invoking control on cancel.

## Entry and history

Read detail in order from name and current count through record, dates, amount, completion and history. “Düzenle” opens amount, unit and note. Offer sayfa, tekrar, dakika, saat, metre, kilometre and a custom label. “Kaydet” preserves the completion flag. Apply target changes tomorrow. Announce the saved value and return to “Düzenle”. On failure retain input and focus “Kaydedilemedi. Tekrar dene”.

A break reads “25 Aralık’ta zincir kırıldı. 23–24 Aralık, 2 gün.” Offer “Bugünden devam et” and “Hedefi düzenle”. After resuming, keep the previous dates visible. Before correcting a gap between three and two days, announce “25 Aralık eklenecek. 2 günlük zincirin 6 güne çıkacak.” Show both ranges. “Vazgeç” preserves two. “Onayla” joins six. Return to the edited date.

## Home widget

See [examples and spoken summaries](specs/003-design-system/study.md). Choose an active chain by name. Compact shows title, count and completion. Expanded adds the strip and optional amount. Drop the strip first when space shrinks. Title opens detail. Completion is independent, repeat-safe and never exposes notes. Stale taps refresh without saving. For unavailable selections show “Zincir seç”. On failure retain count and announce “Kayıt yapılamadı, tekrar dene”. Keep focus on the action after updates.

## Appearance and access

Use system type with 16 sp body, 14 sp dates, 22 sp titles and 40 sp headings. Run numerals may reach 84 sp. Use a 4 dp grid, 16–28 dp side margins and 48 dp minimum targets. At 320 dp or 200% text, wrap names and stack records, amount and actions. Make the strip one summary opening a vertical dated list. Never require gestures, animation or color to identify state.

| Role | Light | Dark |
| --- | --- | --- |
| Surface | #FCFCF7 | #182722 |
| Text | #182722 | #FCFCF7 |
| Pine | #006A56 | #87E4C1 |
| Clay | #93431E | #FFBE97 |
| Iris | #4E548D | #C7C6FF |

Offer “Sistem”, “Açık”, “Koyu” globally and named accents per chain. Use the surface color for text on solid accents. Announce selected options. Keep normal text contrast at or above 4.5 to 1.

## Backup

Read “Yedekle” and “Geri yükle” with the plain text disclosure first. Show chain and entry counts, replacement warning and an option to back up before confirmation. Focus cancel by default. Rejected files announce the reason and return to file selection without changing records. Successful restore announces the count and opens the validated launch destination.
