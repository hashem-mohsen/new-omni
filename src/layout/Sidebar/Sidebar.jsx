// =============================================================
// <Sidebar /> – main app navigation
// -------------------------------------------------------------
// Builds the sidebar from:
//   sidebarMenu.js   → which items exist (structure)
//   sidebar.mock.js  → workspace, user, counts (temporary data)
// State:
//   collapsed → saved in localStorage (remembered after reload)
//   activeId  → the item whose `path` matches the current route; items
//               without a page yet are highlighted locally until the route changes
//   query     → search text; filters the menu while expanded
// =============================================================
import { useCallback, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useLocation, useNavigate } from 'react-router-dom'
import { STORAGE_KEYS } from '@/config/app.config'
import { usePersistentState } from '@/shared/hooks/usePersistentState'
import { SIDEBAR_MENU } from './sidebarMenu'
import { MOCK_COUNTS, MOCK_USER, MOCK_WORKSPACE } from './sidebar.mock'
import { filterSidebarMenu, getFirstMenuId } from './filterSidebarMenu'
import SidebarHeader from './SidebarHeader'
import SidebarSearch from './SidebarSearch'
import SidebarItem from './SidebarItem'
import SidebarUser from './SidebarUser'
import './Sidebar.scss'

// Every menu item (incl. sub-items) that owns a route: path → id
const ROUTE_ITEMS = SIDEBAR_MENU.flatMap((section) => section.items).filter((item) => item.path)

function Sidebar() {
  const { t } = useTranslation()
  const [collapsed, setCollapsed] = usePersistentState(STORAGE_KEYS.sidebarCollapsed, false)
  const { pathname } = useLocation()
  const navigate = useNavigate()
  // Local pick for items without a page; only valid on the route where it was made
  const [picked, setPicked] = useState(null)
  // "/campaigns/new" still highlights "Campaigns" ("/" only matches exactly)
  const routeId = ROUTE_ITEMS.find(
    (item) => item.path === pathname || (item.path !== '/' && pathname.startsWith(`${item.path}/`)),
  )?.id
  const activeId = picked?.pathname === pathname ? picked.id : routeId

  const selectItem = (id) => {
    const target = ROUTE_ITEMS.find((item) => item.id === id)
    if (target) {
      setPicked(null)
      navigate(target.path)
    } else {
      setPicked({ id, pathname })
    }
  }
  const [query, setQuery] = useState('')
  const searchRef = useRef(null)

  // Search only applies to the expanded sidebar
  const isSearching = !collapsed && query.trim() !== ''
  const menu = isSearching ? filterSidebarMenu(SIDEBAR_MENU, query, t) : SIDEBAR_MENU

  // Expand (if needed) then focus the search box.
  // requestAnimationFrame waits for the expanded input to be rendered.
  // useCallback keeps the same function between renders (used by the effect below)
  const openSearch = useCallback(() => {
    setCollapsed(false)
    requestAnimationFrame(() => searchRef.current?.focus())
  }, [setCollapsed])

  // Enter in the search box: select the first result and reset the search
  const jumpToFirstResult = () => {
    const id = getFirstMenuId(menu)
    if (!id) return
    selectItem(id)
    setQuery('')
    searchRef.current?.blur()
  }

  // Global shortcut: Ctrl+K (Windows) / ⌘K (Mac) focuses the search
  useEffect(() => {
    const handleShortcut = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault() // stop the browser's own Ctrl+K
        openSearch()
      }
    }
    window.addEventListener('keydown', handleShortcut)
    return () => window.removeEventListener('keydown', handleShortcut)
  }, [openSearch])

  return (
    <aside className={`omni-sidebar ${collapsed ? 'is-collapsed' : ''}`}>
      <SidebarHeader
        collapsed={collapsed}
        onToggle={() => setCollapsed((value) => !value)}
        workspace={MOCK_WORKSPACE}
      />

      <SidebarSearch
        collapsed={collapsed}
        value={query}
        onChange={setQuery}
        onSubmit={jumpToFirstResult}
        onOpen={openSearch}
        inputRef={searchRef}
      />

      <nav className="omni-sidebar__nav" aria-label={t('sidebar.navigation')}>
        {menu.map((section) => (
          <div key={section.id} className="omni-sidebar__section">
            {/* Section titles (ENGAGE, CONFIGURE) are hidden when collapsed */}
            {section.title && !collapsed && (
              <div className="omni-sidebar__section-title">{t(`sidebar.sections.${section.title}`)}</div>
            )}
            <ul className="omni-sidebar__list">
              {section.items.map((item) => (
                <SidebarItem
                  key={item.id}
                  item={item}
                  count={MOCK_COUNTS[item.id]}
                  collapsed={collapsed}
                  forceOpen={isSearching}
                  activeId={activeId}
                  onSelect={selectItem}
                />
              ))}
            </ul>
          </div>
        ))}

        {menu.length === 0 && <p className="omni-sidebar__empty">{t('sidebar.noResults')}</p>}
      </nav>

      {!collapsed && <SidebarUser user={MOCK_USER} />}
    </aside>
  )
}

export default Sidebar
