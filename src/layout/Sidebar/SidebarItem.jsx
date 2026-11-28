// =============================================================
// One sidebar menu item (+ its sub-items, if any)
// -------------------------------------------------------------
// Expanded  : icon + label + badge/chevron. Groups (items with children)
//             open/close an inline submenu – only one at a time,
//             the open state lives in Sidebar.jsx.
// Collapsed : icon only + count badge on its corner; groups get a small
//             dot next to the icon. Hovering / focusing shows
//             a popover on the side – done in pure CSS (Sidebar.scss):
//               • tooltip  → label + badge + shortcut
//               • flyout   → the sub-items (e.g. Automation)
// =============================================================
import { useRef } from 'react'
import { useTranslation } from 'react-i18next'
import Icon from '@/shared/components/Icon/Icon'
import Badge from '@/shared/components/Badge/Badge'

// List of sub-item buttons – shared by the inline submenu and the flyout
function SubItems({ items, activeId, onSelect }) {
  const { t } = useTranslation()

  return items.map(({ id }) => (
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

// Collapsed popovers are position: fixed (the nav scrolls), so they need the
// item's place on screen: x = the item's end edge, measured from the start side.
function placePopover(element) {
  const rect = element.getBoundingClientRect()
  const isRtl = getComputedStyle(element).direction === 'rtl'
  element.style.setProperty('--omni-popover-x', `${isRtl ? window.innerWidth - rect.left : rect.right}px`)
  element.style.setProperty('--omni-popover-top', `${rect.top}px`)
  element.style.setProperty('--omni-popover-center', `${rect.top + rect.height / 2}px`)
}

function SidebarItem({ item, count, collapsed, open = false, activeId, onSelect, onToggle }) {
  const { t } = useTranslation()
  const itemRef = useRef(null)
  const handleEnter = () => collapsed && placePopover(itemRef.current)

  const label = t(`sidebar.nav.${item.id}`)
  const hasChildren = Boolean(item.children)
  const hasActiveChild = Boolean(item.children?.some((child) => child.id === activeId))
  // When collapsed, the parent lights up if one of its sub-items is active
  const isActive = activeId === item.id || (collapsed && hasActiveChild)
  // Expanded: an open group (or one holding the active page) gets white, bolder text
  const isCurrentGroup = !collapsed && hasChildren && (open || hasActiveChild)
  const badgeClass = item.badge === 'neutral' ? 'omni-sidebar__badge--neutral' : ''

  // Groups toggle their submenu; normal items become active
  const handleClick = () => (hasChildren ? onToggle(item.id) : onSelect(item.id))

  const linkClass = ['omni-sidebar__link', isActive && 'is-active', isCurrentGroup && 'is-current']
    .filter(Boolean)
    .join(' ')

  return (
    <li className="omni-sidebar__item" ref={itemRef} onMouseEnter={handleEnter} onFocus={handleEnter}>
      <button
        type="button"
        className={linkClass}
        aria-current={isActive ? 'page' : undefined}
        aria-expanded={hasChildren && !collapsed ? open : undefined}
        aria-label={collapsed ? label : undefined}
        onClick={handleClick}
      >
        <span className="omni-sidebar__link-icon">
          <Icon name={item.icon} size={collapsed ? 18 : 17} />
          {collapsed && <Badge count={count} className={`omni-sidebar__icon-badge ${badgeClass}`} />}
        </span>

        {collapsed && hasChildren && <span className="omni-sidebar__group-dot" aria-hidden="true" />}

        {!collapsed && (
          <>
            <span className="omni-sidebar__label">{label}</span>
            <Badge count={count} className={badgeClass} />
            {hasChildren && (
              <Icon
                name={open ? 'chevron-down' : 'chevron-right'}
                size={14}
                flipRtl={!open}
                className="omni-sidebar__chevron"
              />
            )}
          </>
        )}
      </button>

      {/* Expanded: inline submenu with a vertical guide line */}
      {!collapsed && hasChildren && open && (
        <ul className="omni-sidebar__submenu">
          <SubItems items={item.children} activeId={activeId} onSelect={onSelect} />
        </ul>
      )}

      {/* Collapsed: flyout for parents, tooltip for normal items */}
      {collapsed &&
        (hasChildren ? (
          <div className="omni-sidebar__popover omni-sidebar__flyout">
            <div className="omni-sidebar__flyout-title">{label}</div>
            <ul className="list-unstyled m-0">
              <SubItems items={item.children} activeId={activeId} onSelect={onSelect} />
            </ul>
          </div>
        ) : (
          <div className="omni-sidebar__popover omni-sidebar__tooltip" aria-hidden="true">
            {label}
            <Badge count={count} className={badgeClass} />
            {item.shortcut && <span className="omni-sidebar__shortcut">{item.shortcut}</span>}
          </div>
        ))}
    </li>
  )
}

export default SidebarItem
