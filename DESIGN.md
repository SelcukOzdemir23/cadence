# Cadence for Android

[Daily journal decisions](specs/014-today-journal/research.md)

## Reading a chain

Seven dates end with today. Link adjacent completed days and break the connection on a miss. The list and chain color preview place dates inside the links. An underlined number without a disc marks a miss. An open ring indicates today. A dot precedes tracking. Detail and enlarged type use checks and dashed rings with a separate date row in detail when space permits. Announce chain, date and status together. A thin line below the amount shows progress toward a positive goal and stops at the target. Only an explicit completion changes the run.

## Daily use

- Keep add and settings in the masthead. The local date heads the journal. Tümü shows all active chains in stable order. Kalanlar shows only tracked, incomplete chains. When a row disappears after completion, keep a named undo action below the list until another mark, a tab change or a date change.
- Read each row as name, count, date summary, progress, then action. For example “Kitap oku, 12 gün. Bugün 20 sayfa, hedef 50. Henüz tamamlanmadı.” Title opens detail. “Tamamla” changes only completion, keeps the recorded amount and offers “Geri al”. Without a unit or target, progress reads “Gün kaydı” and opens the day record. Keep completed rows in place even when all are done.
- Detail repeats current count, record, strip and the same completion action, then “Geçmiş”. Its ⋮ button opens “Zincir seçenekleri”: unit and target, rename, appearance, start selection, archive and delete. “Zincirlerim” returns to the list and keeps the scroll position. See [navigation contract](specs/013-daily-design/contracts/navigation.md).
- Settings gathers appearance, backup and archive, and “Açılışta listeyi göster” while a chain is pinned. Global appearance controls theme and default color. Chain appearance previews the actual week and allows returning to the inherited color.
- First visit starts on “İlk zincirini oluştur”. Focus “Zincir adı”, keep optional units and target collapsed and return to the created row. Keep invalid input and announce the reason inline.
- Archive preserves history and disables logging. For deletion ask “Kitap oku ve tüm geçmişi silinsin mi?” Focus “Vazgeç” initially. Every destructive action is drawn in the danger color.

## Entry and history

Read detail in order from name and current count through record, dates, amount, completion and history. “Gün kaydı” opens amount and note; “Kaydet” preserves the completion flag. Unit and target change tomorrow from “Birim ve hedef” and keep earlier records. Offer sayfa, tekrar, dakika, saat, metre, kilometre and a custom label. Announce a save and return to the calling view. On failure retain input and announce the reason.

A break reads the first missed date with “Zincir kırıldı”, the previous range and its length, and offers “Bugünden devam et”. Resuming keeps the previous dates visible. Corrections show the date, whether a mark is added or removed, then the runs before and after with current and record counts. “Vazgeç” leaves them unchanged; “Onayla” applies the change and returns to the edited date.

## Home widget

See [examples and spoken summaries](specs/003-design-system/study.md). Choose an active chain by name. Compact shows title, count and completion. Expanded adds the strip and optional amount. Drop the strip first when space shrinks. Title opens detail. Completion is independent, repeat-safe and never exposes notes. Stale taps refresh without saving. For unavailable selections show “Zincir seç”. On failure retain count and announce “Kayıt yapılamadı, tekrar dene”. Keep focus on the action after updates.

## Appearance and access

Use Android system serif for the date, masthead and page headings. Use system sans for controls with 16 sp body, 14 sp dates, 22 sp titles, 28–36 sp page headings and 32–40 sp home headings. Run numerals may reach 64 sp. Use a 4 dp grid, 16–24 dp side margins and 48 dp minimum targets. At 320 dp or 200% text, wrap names and stack progress and actions. The strip opens one dated history for its chain. Measure system bar insets, virtualize long lists and keep the selected row in place on return. Never require gestures, animation or color to identify state.

| Role | Light | Dark |
| --- | --- | --- |
| Surface | #FCFCF7 | #182722 |
| Text | #182722 | #FCFCF7 |
| Pine | #006A56 | #87E4C1 |
| Clay | #93431E | #FFBE97 |
| Iris | #4E548D | #C7C6FF |

Offer “Sistem”, “Açık”, “Koyu” globally and named accents per chain. Each accent choice shows its own swatch, and the status bar matches the surface. Use the surface color for text on solid accents. Announce selected options. Keep normal text contrast at or above 4.5 to 1.

## Backup

Read “Yedekle” and “Geri yükle” with the plain text disclosure first. Show chain and entry counts, replacement warning and an option to back up before confirmation. Focus cancel by default. Rejected files announce the reason and return to file selection without changing records. Successful restore announces the count and opens the validated launch destination.

## Bottom navigation

Keep Bugün, Hafta and Ayarlar above the system inset. The bar uses a low-contrast surface in both themes (#EFF2EC and #21372F). Fill only the selected tab with the accent, use surface text on it and expose its selected state. Stack symbols over labels when space is tight. Reserve space below scrolling content and hide the bar on nested screens. Keep creation in the Today masthead.

Hafta shows the last seven local dates. Bar heights use the same scale across days, counting completed active chains. Each chain row reports completed days out of tracked days. Large type uses dated text rows. Back from a calendar returns to the section that opened it.

## Local reminders

A chain's options show an optional local time. Open the Android clock first. Only ask for notification permission after time selection. Cancel preserves the previous setting. When access is blocked, give a settings route and keep removal available. Display the time in 24-hour format.

Reminders run on the device. Android may batch them. A tap opens the chain without recording completion. The notification includes the name and omits amounts and notes. A completed day suppresses the alert. Archive, deletion and backup replacement remove the rule. Device alarm times are excluded from portable JSON.

## Chain organization

Show the order control beside add on Today with two or more active chains. The editor always
contains all active chains. Drag by the handle, or use the named arrow controls. Save commits
the draft and Back discards it. Completed items keep their positions. An archived chain retains
its slot. The chain appearance screen offers eight optional line icons and a clear control.
The chain name stays visible with the icon. New and migrated chains start without an icon.

## Chain statistics

Open İstatistikler from a chain's detail. The last seven dates follow the Week tab, including today. Show the current calendar month on the current year page. Year arrows stay within the chain's lifetime. Select a tracked month on the Monday-first map to see counts and totals. Use squares for completions, a ring for open today and distinct dot sizes for missed and untracked days.

Divide explicit completions by tracked dates through today. Preserve nonzero and below-100 percentages near rounding boundaries. Sum amounts independently of completion using the unit saved on each date. Distinguish zero from missing. Keep private notes out of statistics.

## First run

The launcher and Today share a C with a check. Android controls the adaptive outline and themed tint. On an empty Today, keep creation primary. Offer restore from a file when no chains exist, or direct archive access when previous chains exist. Back returns to the originating section. Settings keeps both export and restore.

## Today organization

Show the completion count for tracked chains in the chosen category, including completed chains in Remaining mode. Hide category navigation until at least one active chain has a category. Stars move favorites above other rows without writing the manual order or changing launch focus. Animate the count briefly on increases unless reduced motion is enabled. App completion can request Android touch feedback when opted in. Undo stays silent.
