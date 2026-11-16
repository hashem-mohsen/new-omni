// =============================================================
// One sidebar menu item (+ its sub-items, if any)
// -------------------------------------------------------------
// Expanded  : icon + label + badge/chevron. Items with children
//             open/close an inline submenu.
// Collapsed : icon only (+ status dot). Hovering / focusing shows
//             a popover on the side – done in pure CSS (Sidebar.scss):
//               • tooltip  → label + badge + shortcut
//               • flyout   → the sub-items (e.g. Automation)
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Icon from '@/shared/components/Icon/Icon'
import Badge from '@/shared/components/Badge/Badge'

// List of sub-item buttons – shared by the inline submenu and the flyout
function SubItems({ ids, activeId, onSelect }) {
  const { t } = useTranslation()

  return ids.map((id) => (
    <li key={id}>
      <button
        type="button"
        className={`omni-sidebar__sublink ${activeId === id ? 'is-active' : ''}`}
        aria-current={activeId === id ? 'page' : undefined}
        onClick={() => onSelect(id)}
      >
        {t(`sidebar.nav.${id}`)}
      </button>
    </li>
  ))
}

// forceOpen: keep the submenu open regardless of the user's toggle
// (used while searching so matching sub-items are visible)
function SidebarItem({ item, count, collapsed, forceOpen = false, activeId, onSelect }) {
  const { t } = useTranslation()
  const [userOpen, setUserOpen] = useState(Boolean(item.defaultOpen))
  const open = forceOpen || userOpen

  const label = t(`sidebar.nav.${item.id}`)
  const hasChildren = Boolean(item.children)
  // When collapsed, the parent lights up if one of its sub-items is active
  const isActive = activeId === item.id || (collapsed && item.children?.includes(activeId))

  // Parents toggle their submenu; normal items become active
  const handleClick = () => (hasChildren ? setUserOpen((value) => !value) : onSelect(item.id))

  return (
    <li className="omni-sidebar__item">
      <button
        type="button"
        className={`omni-sidebar__link ${isActive ? 'is-active' : ''}`}
        aria-current={isActive ? 'page' : undefined}
        aria-expanded={hasChildren && !collapsed ? open : undefined}
        aria-label={collapsed ? label : undefined}
        onClick={handleClick}
      >
        <span className="omni-sidebar__link-icon">
          <Icon name={item.icon} size={collapsed ? 18 : 17} />
          {collapsed && item.dot && count > 0 && <Badge dot color={item.dot} className="omni-sidebar__dot" />}
        </span>

        {!collapsed && (
          <>
            <span className="omni-sidebar__label">{label}</span>
            <Badge count={count} />
            {item.arrow && <Icon name="chevron-right" size={14} flipRtl className="omni-sidebar__chevron" />}
            {hasChildren && (
              <Icon name="chevron-down" size={14} className={`omni-sidebar__chevron ${open ? '' : 'is-closed'}`} />
            )}
          </>
        )}
      </button>

      {/* Expanded: inline submenu with a vertical guide line */}
      {!collapsed && hasChildren && open && (
        <ul className="omni-sidebar__submenu">
          <SubItems ids={item.children} activeId={activeId} onSelect={onSelect} />
        </ul>
      )}

      {/* Collapsed: flyout for parents, tooltip for normal items */}
      {collapsed &&
        (hasChildren ? (
          <div className="omni-sidebar__popover omni-sidebar__flyout">
            <div className="omni-sidebar__flyout-title">{label}</div>
            <ul className="list-unstyled m-0">
              <SubItems ids={item.children} activeId={activeId} onSelect={onSelect} />
            </ul>
          </div>
        ) : (
          <div className="omni-sidebar__popover omni-sidebar__tooltip" aria-hidden="true">
            {label}
            <Badge count={count} />
            {item.shortcut && <span className="omni-sidebar__shortcut">{item.shortcut}</span>}
          </div>
        ))}
    </li>
  )
}

export default SidebarItem
