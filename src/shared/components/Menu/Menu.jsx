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
//   item.onSelect      may be omitted – the item then only closes the menu
// Empty `items` → the button is rendered disabled (keeps rows aligned).
// Keyboard: opens focused on the first item, ↑/↓/Home/End, Esc closes.
// =============================================================
import { useId } from 'react'
import Icon from '@/shared/components/Icon/Icon'
import Button from '@/shared/components/Button/Button'
import { handleListKeys, usePopover } from '@/shared/hooks/usePopover'
import './Menu.scss'

function Menu({ label, items, icon = 'more', align = 'end', placement = 'bottom', header, className = '' }) {
  const { open, toggle, close, rootRef, triggerRef } = usePopover({ focusSelector: '[role="menuitem"]' })
  const menuId = useId()

  const run = (item) => {
    close()
    item.onSelect?.()
  }

  return (
    <div className={`omni-menu ${className}`} ref={rootRef}>
      <Button
        ref={triggerRef}
        variant="ghost"
        size="sm"
        icon={icon}
        iconOnly
        label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        disabled={items.length === 0}
        onClick={toggle}
      />

      {open && (
        <div
          id={menuId}
          className={`omni-menu__list omni-menu__list--${align} omni-menu__list--${placement}`}
          role="menu"
          aria-label={label}
          onKeyDown={(event) => handleListKeys(event, '[role="menuitem"]')}
        >
          {header && <div className="omni-menu__header">{header}</div>}
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              role="menuitem"
              className={`omni-menu__item ${item.danger ? 'is-danger' : ''}`}
              onClick={() => run(item)}
            >
              {item.icon && <Icon name={item.icon} size={14} />}
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export default Menu
