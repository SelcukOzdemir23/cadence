# Sample schema v1

Completion.day is the primary key, a device-local Gregorian YYYY-MM-DD string for the sole fixed sample. Presence means complete. Insert only today's date, ignore duplicates, preserve previous rows. A new day has no row. Never rebuild on upgrade. Future multi-chain storage uses a separate application ID.
