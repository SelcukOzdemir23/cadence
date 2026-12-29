# Presentation state

**LaunchPreference** has one optional field `chainId`. Absent means list. An active reference opens detail. Clear an invalid reference when archiving, deleting or restoring. Older backups without the preference open the list.

**Day presentation** derives from the [manifesto model](../002-product-manifesto/data-model.md). Completed, missed, open and future states share the same date across list, detail and widget. Today is an independent indicator. A user action changes completion. Changing the opening view never changes a record.
