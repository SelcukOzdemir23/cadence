# Linked days · first review

![Turkish home, history and widget examples](study.svg)

The strip ends today. A filled check adds a day, a dash interrupts the path, and an underline locates today even after completion. The count can exceed seven because the strip shows only the most recent week. The detail example uses the dark theme. The two widget states demonstrate different themes independently of completion.

## Read aloud

- Home row, then action — “Kitap oku. Düne kadar 12 gün. Bugün 20 sayfa, hedef 50. Henüz tamamlanmadı.” Then “Bugünü tamamla”.
- History, newest first — “Yürü. 26–29 Aralık, 4 gün. 25 Aralık, zincir kırıldı. 23–24 Aralık, 2 gün.”
- Widget after action — “Kitap oku. Bugün tamamlandı. 20 sayfa. Zincir 13 gün.” Keep focus on the changed status. Do not repeat the announcement for a second tap.

When narrow, use one accessible summary for the strip and open a dated list for individual entries. Stack amount and action at large text sizes. Avoid shrinking hit targets to fit seven buttons. The examples illustrate direction only. Validate sizing and contrast in the design plan.

## Research notes

- [Mobile Android Design](https://www.skills.sh/wshobson/agents/mobile-android-design) covers adaptive layout and Material theming. Treat Compose samples as reference only.
- [Android widget quality](https://developer.android.com/docs/quality-guidelines/widget-quality) informs resize and configuration states. Keep the action available when the strip no longer fits.
- [Android accessibility defaults](https://developer.android.com/develop/ui/compose/accessibility/api-defaults) inform the 48 dp target and grouped semantics.
