// =============================================================
// Sidebar search helpers (pure functions – no React)
// =============================================================

// Keep only the items whose *translated* label contains the query.
// - A parent whose own label matches keeps all its sub-items.
// - Otherwise a parent stays only if some sub-items match (just those are kept).
// - Sections left with no items are removed.
// `t` is the i18next translate function, so search works in Arabic too.
export function filterSidebarMenu(menu, query, t) {
  const text = query.trim().toLowerCase()
  if (!text) return menu

  const matches = (id) => t(`sidebar.nav.${id}`).toLowerCase().includes(text)

  return menu
    .map((section) => ({
      ...section,
      items: section.items.flatMap((item) => {
        if (matches(item.id)) return [item]
        const children = item.children?.filter((child) => matches(child.id))
        return children?.length ? [{ ...item, children }] : []
      }),
    }))
    .filter((section) => section.items.length > 0)
}

// The item "Enter" jumps to: the first result
// (or its first sub-item when the first result is a parent like Automation).
export function getFirstMenuId(menu) {
  const first = menu[0]?.items[0]
  return first?.children?.[0]?.id ?? first?.id ?? null
}
