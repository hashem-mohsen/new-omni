// =============================================================
// <Menu /> – "⋯" button that opens a list of actions
//   <Menu
//     label="More actions for White Friday 2026"
//     items={[
//       { id: 'duplicate', label: 'Duplicate', icon: 'copy', onSelect: … },
//       { id: 'delete', label: 'Delete', icon: 'trash', danger: true, onSelect: … },
//     ]}
//   />
// Optional:
//   header={<…/>}      non-interactive block above the items (e.g. the signed-in user)
//   placement="top"    opens above the button (default "bottom")
//   placement="auto"   below, or above when there is no room below (rows at the
//                      end of a table) – sub-menus also shift up to stay on screen
//   trigger={<Avatar …/>}  custom button content instead of the "⋯" icon
//                      (`label` stays the accessible name)
//   size="lg"          Figma "Row actions": 220px wide, radius 12, 36px items
//   floating           the list is placed on the window (position: fixed), so a
//                      scrolling parent (e.g. a list with overflow) can't clip it.
//                      Works with every placement; scrolling / resizing closes it.
//   item.onSelect      may be omitted – the item then only closes the menu
//   item.divider       thin line above the item
//   item.meta          muted text on the end side ("18 open")
//   item.leading       node before the label (e.g. an <Avatar size={22} />)
//   item.disabled      greyed out, can't be picked (still focusable, aria-disabled)
//   item.checked       true / false → a ✓ on the end side when true (radio-like)
//   item.children      sub-menu (same item shape), opens beside the item on
//                      hover / click / → (toward the sub-menu). An empty array
//                      shows the chevron without a sub-menu (not available yet).
// Empty `items` → the button is rendered disabled (keeps rows aligned).
// Keyboard: opens focused on the first item, ↑/↓/Home/End, Esc closes.
// =============================================================
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import Icon from '@/shared/components/Icon/Icon'
import Button from '@/shared/components/Button/Button'
import { handleListKeys, usePopover } from '@/shared/hooks/usePopover'
import './Menu.scss'

// Items of one level only (not the ones inside an open sub-menu)
const ITEM = ':scope > .omni-menu__entry > [role^="menuitem"]'

const EDGE = 8 // min distance from the bottom of the window

// Panel that moves up when it would leave the bottom of the window.
// Measured before paint and applied to the DOM directly (no extra render).
function useKeepOnScreen(ref, onOverflow) {
  useLayoutEffect(() => {
    const element = ref.current
    if (element && element.getBoundingClientRect().bottom > window.innerHeight - EDGE) onOverflow(element)
  })
}

// Sub-menu panel: aligned with its item's top, or its bottom when that fits better
function Flyout({ children }) {
  const ref = useRef(null)
  useKeepOnScreen(ref, (element) => {
    element.style.top = 'auto'
    element.style.bottom = '-6px'
  })
  return (
    <div ref={ref} className="omni-menu__flyout">
      {children}
    </div>
  )
}

// Floating list: fixed to the window next to the button (`align` side), below
// it – or above for placement "top", and for "auto" when it doesn't fit below.
function placeOnWindow(element, placement, align) {
  const anchor = element.parentElement.getBoundingClientRect()
  const rtl = document.documentElement.dir === 'rtl'
  const toRight = (align === 'end') !== rtl // lined up with the button's right edge
  const height = element.offsetHeight
  const up =
    placement === 'top' ||
    (placement === 'auto' && window.innerHeight - anchor.bottom < height + EDGE && anchor.top > height + EDGE)
  Object.assign(element.style, {
    left: toRight ? 'auto' : `${anchor.left}px`,
    right: toRight ? `${window.innerWidth - anchor.right}px` : 'auto',
    top: up ? 'auto' : `${anchor.bottom + 4}px`,
    bottom: up ? `${window.innerHeight - anchor.top + 4}px` : 'auto',
  })
}

function MenuList({ placement, floating, align, className, children, ...rest }) {
  const ref = useRef(null)
  useKeepOnScreen(ref, (element) => {
    if (floating || placement !== 'auto') return
    // Only flip when it fits above the button
    const above = element.parentElement.getBoundingClientRect().top
    if (above > element.offsetHeight + EDGE) element.classList.replace('omni-menu__list--bottom', 'omni-menu__list--top')
  })
  useLayoutEffect(() => {
    if (floating && ref.current) placeOnWindow(ref.current, placement, align)
  })
  const side = placement === 'top' ? 'top' : 'bottom'
  return (
    <div ref={ref} className={`${className} omni-menu__list--${floating ? 'floating' : side}`} {...rest}>
      {children}
    </div>
  )
}

function MenuItems({ items, onRun }) {
  const [openId, setOpenId] = useState(null)
  const rtl = typeof document !== 'undefined' && document.documentElement.dir === 'rtl'
  // The sub-menu opens on the start side → that arrow opens it, the other closes it
  const openKey = rtl ? 'ArrowRight' : 'ArrowLeft'
  const closeKey = rtl ? 'ArrowLeft' : 'ArrowRight'

  return items.map((item) => {
    const hasChildren = Array.isArray(item.children)
    const expandable = hasChildren && item.children.length > 0
    const expanded = expandable && openId === item.id
    const role = item.checked !== undefined ? 'menuitemradio' : 'menuitem'

    const handleClick = () => {
      if (item.disabled) return
      if (hasChildren) {
        if (expandable) setOpenId(expanded ? null : item.id)
        return
      }
      onRun(item)
    }

    const handleKeyDown = (event) => {
      if (expandable && event.key === openKey) {
        event.preventDefault()
        event.stopPropagation()
        setOpenId(item.id)
        // Focus the first sub-menu item once it is rendered
        requestAnimationFrame(() =>
          event.target.parentElement?.querySelector('.omni-menu__flyout [role^="menuitem"]')?.focus(),
        )
      }
    }

    return (
      <div
        key={item.id}
        className="omni-menu__entry"
        onMouseEnter={expandable ? () => setOpenId(item.id) : undefined}
        onMouseLeave={expandable ? () => setOpenId(null) : undefined}
      >
        {item.divider && <span className="omni-menu__divider" role="separator" />}
        <button
          type="button"
          role={role}
          aria-checked={item.checked !== undefined ? Boolean(item.checked) : undefined}
          aria-haspopup={hasChildren ? 'menu' : undefined}
          aria-expanded={expandable ? expanded : undefined}
          aria-disabled={item.disabled || undefined}
          className={`omni-menu__item ${item.danger ? 'is-danger' : ''} ${expanded ? 'is-open' : ''} ${item.disabled ? 'is-disabled' : ''}`}
          onClick={handleClick}
          onKeyDown={handleKeyDown}
        >
          {item.icon && <Icon name={item.icon} size={14} />}
          {item.leading}
          <span className="omni-menu__label">{item.label}</span>
          {item.meta !== undefined && <span className="omni-menu__meta">{item.meta}</span>}
          {item.checked && <Icon name="check" size={14} className="omni-menu__check" />}
          {hasChildren && <Icon name="chevron-right" size={14} flipRtl className="omni-menu__chevron" />}
        </button>

        {expanded && (
          <Flyout>
            <div
              className="omni-menu__list omni-menu__list--sub"
              role="menu"
              aria-label={item.label}
              onKeyDown={(event) => {
                event.stopPropagation()
                if (event.key === closeKey) {
                  event.preventDefault()
                  setOpenId(null)
                  event.currentTarget.closest('.omni-menu__entry')?.querySelector('[role^="menuitem"]')?.focus()
                  return
                }
                handleListKeys(event, ITEM)
              }}
            >
              <MenuItems items={item.children} onRun={onRun} />
            </div>
          </Flyout>
        )}
      </div>
    )
  })
}

function Menu({ label, items, icon = 'more', align = 'end', placement = 'bottom', size = 'md', floating = false, header, trigger, className = '' }) {
  const { open, setOpen, toggle, close, rootRef, triggerRef } = usePopover({ focusSelector: '[role^="menuitem"]' })
  const menuId = useId()

  // A floating list would drift away from its button – scrolling or resizing closes it
  useEffect(() => {
    if (!open || !floating) return undefined
    const dismiss = (event) => {
      if (event.type === 'scroll' && rootRef.current?.contains(event.target)) return
      setOpen(false)
    }
    window.addEventListener('scroll', dismiss, true)
    window.addEventListener('resize', dismiss)
    return () => {
      window.removeEventListener('scroll', dismiss, true)
      window.removeEventListener('resize', dismiss)
    }
  }, [open, floating, rootRef, setOpen])

  const run = (item) => {
    close()
    item.onSelect?.()
  }

  const triggerProps = {
    ref: triggerRef,
    'aria-haspopup': 'menu',
    'aria-expanded': open,
    'aria-controls': open ? menuId : undefined,
    disabled: items.length === 0,
    onClick: toggle,
  }

  return (
    <div className={`omni-menu omni-menu--${size} ${className}`} ref={rootRef}>
      {trigger ? (
        <button type="button" className="omni-menu__trigger" aria-label={label} title={label} {...triggerProps}>
          {trigger}
        </button>
      ) : (
        <Button variant="ghost" size="sm" icon={icon} iconOnly label={label} {...triggerProps} />
      )}

      {open && (
        <MenuList
          id={menuId}
          placement={placement}
          floating={floating}
          align={align}
          className={`omni-menu__list omni-menu__list--${align}`}
          role="menu"
          aria-label={label}
          onKeyDown={(event) => handleListKeys(event, ITEM)}
        >
          {header && <div className="omni-menu__header">{header}</div>}
          <MenuItems items={items} onRun={run} />
        </MenuList>
      )}
    </div>
  )
}

export default Menu
