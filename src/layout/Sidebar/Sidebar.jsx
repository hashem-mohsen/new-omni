// =============================================================
// <Sidebar /> – main app navigation
// -------------------------------------------------------------
// Builds the sidebar from:
//   sidebarMenu.js   → which items exist (structure)
//   useSession()     → workspace + signed-in user (API)
//   sidebar.api.js   → badge counts (unread chats, connected channels) –
//                      loaded again on every route change
// State:
//   collapsed → saved in localStorage (remembered after reload)
//   activeId  → the item whose `path` matches the current route; items
//               without a page yet are highlighted locally until the route changes
//   openId    → the one submenu that is open (accordion). Follows the
//               active route's parent until the user toggles a group.
//   query     → search text; filters the menu while expanded
// Props (all optional – the defaults are the workspace app):
//   menu         menu structure (default sidebarMenu.js)
//   brand        { title, subtitle } next to the logo (default Omni + workspace)
//   account      { user, links, logout: { text, onConfirm } } for the footer
//                (default: the signed-in user from useSession)
//   getCounts    badge-count fetcher (default sidebar.api.js)
//   searchLabel  search placeholder;  className  extra class on <aside>
// The admin panel passes its own (features/admin/AdminShell.jsx).
// =============================================================
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useLocation, useNavigate } from 'react-router-dom'
import { STORAGE_KEYS } from '@/config/app.config'
import { usePersistentState } from '@/shared/hooks/usePersistentState'
import { useSession } from '@/shared/session/sessionStore'
import { SIDEBAR_MENU, flattenMenu, getParentId } from './sidebarMenu'
import { useApiData } from '@/shared/hooks/useApiData'
import { getSidebarCounts } from './sidebar.api'
import { filterSidebarMenu, getFirstMenuId } from './filterSidebarMenu'
import SidebarHeader, { SidebarToggle } from './SidebarHeader'
import SidebarSearch from './SidebarSearch'
import SidebarItem from './SidebarItem'
import SidebarUser from './SidebarUser'
import './Sidebar.scss'

function Sidebar({ menu: fullMenu = SIDEBAR_MENU, brand, account, getCounts = getSidebarCounts, searchLabel, className = '' }) {
  const { t } = useTranslation()
  // null while loading / if loading failed – the header stays empty, the account block falls back
  const { user: sessionUser, workspace, isAuthenticated } = useSession()
  // The account block (with Log out) stays even when the profile couldn't load
  const user = account
    ? account.user
    : (sessionUser ?? (isAuthenticated ? { name: t('sidebar.account.fallbackName'), role: null } : null))
  const header = brand ?? { title: t('app.name'), subtitle: workspace?.name }
  // Every menu item (incl. sub-items) that owns a route
  const routeItems = useMemo(() => flattenMenu(fullMenu).filter((item) => item.path), [fullMenu])
  const [collapsed, setCollapsed] = usePersistentState(STORAGE_KEYS.sidebarCollapsed, false)
  const { pathname } = useLocation()
  const navigate = useNavigate()
  // Badge counts – the route is a param, so leaving the inbox (chats read) refreshes them
  const { data: counts } = useApiData(getCounts, { pathname })
  // Local pick for items without a page; only valid on the route where it was made
  const [picked, setPicked] = useState(null)
  // "/campaigns/new" still highlights "Campaigns" ("/" only matches exactly)
  // Longest matching path wins ("/campaigns/ads" → Ads, not All campaigns)
  const routeId = routeItems.filter(
    (item) => item.path === pathname || (item.path !== '/' && pathname.startsWith(`${item.path}/`)),
  ).sort((a, b) => b.path.length - a.path.length)[0]?.id
  const activeId = picked?.pathname === pathname ? picked.id : routeId

  // Accordion: by default the group holding the active item is open.
  // A manual toggle is remembered only until the active item changes.
  const [toggled, setToggled] = useState(null)
  // (`toggled &&` – on a path with no menu item activeId is undefined, like an unset toggle)
  const openId = toggled && toggled.activeId === activeId ? toggled.openId : getParentId(activeId, fullMenu)
  const toggleGroup = (id) => setToggled({ activeId, openId: openId === id ? null : id })

  const selectItem = (id) => {
    const target = routeItems.find((item) => item.id === id)
    if (target) {
      setPicked(null)
      navigate(target.path)
    } else {
      setPicked({ id, pathname })
    }
  }
  const toggleCollapsed = () => setCollapsed((value) => !value)
  const [query, setQuery] = useState('')
  const searchRef = useRef(null)

  // Search only applies to the expanded sidebar
  const isSearching = !collapsed && query.trim() !== ''
  const menu = isSearching ? filterSidebarMenu(fullMenu, query, t) : fullMenu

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

  // Global shortcut: "/" focuses the search – ignored while typing in a field
  useEffect(() => {
    const handleShortcut = (event) => {
      if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey) return
      const { target } = event
      if (target instanceof Element && (target.isContentEditable || target.closest('input, textarea, select'))) return
      event.preventDefault() // don't type the "/" into the search box
      openSearch()
    }
    window.addEventListener('keydown', handleShortcut)
    return () => window.removeEventListener('keydown', handleShortcut)
  }, [openSearch])

  return (
    <aside className={`omni-sidebar ${collapsed ? 'is-collapsed' : ''} ${className}`}>
      <SidebarHeader collapsed={collapsed} onToggle={toggleCollapsed} title={header.title} subtitle={header.subtitle} />

      <SidebarSearch
        collapsed={collapsed}
        value={query}
        onChange={setQuery}
        onSubmit={jumpToFirstResult}
        onOpen={openSearch}
        inputRef={searchRef}
        placeholder={searchLabel}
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
                  count={counts?.[item.id]}
                  collapsed={collapsed}
                  open={isSearching || openId === item.id}
                  activeId={activeId}
                  onSelect={selectItem}
                  onToggle={toggleGroup}
                />
              ))}
            </ul>
          </div>
        ))}

        {menu.length === 0 && <p className="omni-sidebar__empty">{t('sidebar.noResults')}</p>}
      </nav>

      {/* Collapsed: avatar + expand toggle pinned to the bottom */}
      {collapsed ? (
        <div className="omni-sidebar__footer">
          {user && <SidebarUser user={user} workspace={workspace} links={account?.links} logout={account?.logout} collapsed />}
          <SidebarToggle collapsed onToggle={toggleCollapsed} />
        </div>
      ) : (
        user && <SidebarUser user={user} workspace={workspace} links={account?.links} logout={account?.logout} />
      )}
    </aside>
  )
}

export default Sidebar
