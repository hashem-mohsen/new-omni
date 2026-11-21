// =============================================================
// <Select /> – custom select (button + listbox)
// -------------------------------------------------------------
//   <Select label="Type" value="all" options={[{ value, label, prefix? }]} onChange={setType} />
//   variant="field" (default) → bordered field
//   variant="link"            → plain text + chevron ("Newest ⌄")
//   size: md 40px (Figma 150×40) | sm 34px
//   align="end"               → menu lines up with the end edge
// `prefix` is any node shown before the label (e.g. <PlatformMark />).
// The selected option gets a ✓. Closes on pick / outside click / Esc.
// Keyboard: ↑/↓/Home/End inside the open list.
// =============================================================
import { useId } from 'react'
import Icon from '@/shared/components/Icon/Icon'
import { handleListKeys, usePopover } from '@/shared/hooks/usePopover'
import './Select.scss'

function Select({ label, value, options, onChange, variant = 'field', size = 'md', align = 'start', className = '' }) {
  const { open, toggle, close, rootRef, triggerRef } = usePopover({ focusSelector: '[aria-selected="true"]' })
  const listId = useId()
  const current = options.find((option) => option.value === value) ?? options[0]

  const select = (next) => {
    onChange(next)
    close()
  }

  return (
    <div className={`omni-select omni-select--${variant} omni-select--${size} ${className}`} ref={rootRef}>
      <button
        ref={triggerRef}
        type="button"
        className="omni-select__button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-label={`${label}: ${current.label}`}
        onClick={toggle}
      >
        {current.prefix}
        <span className="omni-select__value">{current.label}</span>
        <Icon
          name="chevron-down"
          size={variant === 'link' ? 14 : 16}
          className={`omni-select__chevron ${open ? 'is-open' : ''}`}
        />
      </button>

      {open && (
        <div
          id={listId}
          className={`omni-select__menu omni-select__menu--${align}`}
          role="listbox"
          aria-label={label}
          onKeyDown={(event) => handleListKeys(event, '[role="option"]')}
        >
          {options.map((option) => (
            <button
              key={option.value}
              type="button"
              role="option"
              aria-selected={option.value === value}
              className="omni-select__option"
              onClick={() => select(option.value)}
            >
              {option.prefix}
              <span className="omni-select__value">{option.label}</span>
              {option.value === value && <Icon name="check" size={14} className="omni-select__check" />}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export default Select
