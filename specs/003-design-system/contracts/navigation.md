# Entry and return contract

| Event | Destination | Stored choice |
| --- | --- | --- |
| First launch | Empty list with creation | List |
| Normal launch | List or selected active detail at today | Unchanged |
| Pin from detail menu | Remain on detail and announce change | Replace previous selection |
| Open list or inspect another chain | Requested surface | Unchanged |
| Reset from list or pinned detail menu | List | Clear |
| Open widget title | Widget chain detail, or setup if unavailable | Unchanged |
| Restore, archive or delete | Revalidate preference, fall back to list if missing or archived | Keep valid restored choice or clear |

Return from detail leads to the list once. Back from the list leaves the app without reopening a pinned chain. Resume from background keeps the current screen. Re-evaluate the day before accepting a check-in.
