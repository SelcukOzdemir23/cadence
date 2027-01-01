package data

internal val chainIcons = setOf("book", "music", "run", "water", "leaf", "moon", "pen", "weights")

internal fun ChainRepository.setIcon(id: String, icon: String?) = transaction {
    require(icon == null || icon in chainIcons)
    val values = android.content.ContentValues().apply { put("icon", icon) }
    check(update("chains", values, "id=? AND state='active'", arrayOf(id)) == 1)
}

// Only active slots move. An archived chain retains its place on return.
internal fun ChainRepository.reorder(ids: List<String>) = transaction {
    val slots = mutableListOf<Long>()
    val active = mutableSetOf<String>()
    rawQuery("SELECT id,position FROM chains WHERE state='active' ORDER BY position,rowid", null).use {
        while (it.moveToNext()) {
            active.add(it.getString(0))
            slots.add(it.getLong(1))
        }
    }
    require(ids.size == slots.size && ids.toSet() == active)
    ids.forEachIndexed { index, id ->
        execSQL("UPDATE chains SET position=? WHERE id=?", arrayOf(slots[index], id))
    }
}

internal fun String.isOrganizationKey() =
    this == "haptic" || startsWith("favorite:") || startsWith("category:")

internal fun validateOrganization(key: String, value: String) {
    require(key.isOrganizationKey())
    if (key.startsWith("category:")) {
        require(value.isNotBlank() && value == value.trim() && value.codePointCount(0, value.length) <= 32)
        require(value.none { it.isISOControl() })
    } else require(value == "1")
}
