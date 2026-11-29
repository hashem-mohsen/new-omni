// =============================================================
// <Select /> – custom select (button + listbox)
// -------------------------------------------------------------
//   <Select label="Type" value="all" options={[{ value, label, prefix? }]} onChange={setType} />
//   variant="field" (default) → bordered field
//   variant="link"            → plain text + chevron ("Newest ⌄")
//   size: md 40px (Figma 150×40) | sm 34px
//   align="end"               → menu lines up with the end edge
// `prefix` is any node shown before the label (e.g. <PlatformMark />).
// option.meta    → muted text on the end side (e.g. a count "812")
// option.divider → thin line under the option (e.g. after "All channels")
// placeholder   → muted text while `value` matches no option (e.g. "Choose a contact")
// disabled      → read-only field (no menu)
// id            → for a <label htmlFor> (e.g. inside <FormField />)
// menuSize="lg"  → Figma filter menu: 200px wide, radius 12, 36px options
// The selected option gets a ✓. Closes on pick / outside click / Esc.
// Keyboard: ↑/↓/Home/End inside the open list.
// =============================================================
import { Fragment, useId } from 'react'
import Icon from '@/shared/components/Icon/Icon'
import { handleListKeys, usePopover } from '@/shared/hooks/usePopover'
import './Select.scss'

function Select({ label, value, options, onChange, variant = 'field', size = 'md', align = 'start', menuSize = 'md', placeholder, disabled = false, id, className = '' }) {
  const { open, toggle, close, rootRef, triggerRef } = usePopover({ focusSelector: '[aria-selected="true"]' })
  const listId = useId()
  const match = options.find((option) => option.value === value)
  const current = match ?? (placeholder ? { label: placeholder, empty: true } : options[0])

  const select = (next) => {
    onChange(next)
    close()
  }

  return (
    <div className={`omni-select omni-select--${variant} omni-select--${size} ${className}`} ref={rootRef}>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        className="omni-select__button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-label={`${label}: ${current.label}`}
        disabled={disabled}
        onClick={toggle}
      >
        {current.prefix}
        <span className={`omni-select__value ${current.empty ? 'is-placeholder' : ''}`}>{current.label}</span>
        <Icon
          name="chevron-down"
          size={variant === 'link' ? 14 : 16}
          className={`omni-select__chevron ${open ? 'is-open' : ''}`}
        />
      </button>

      {open && (
        <div
          id={listId}
          className={`omni-select__menu omni-select__menu--${align} omni-select__menu--${menuSize}`}
          role="listbox"
          aria-label={label}
          onKeyDown={(event) => handleListKeys(event, '[role="option"]')}
        >
          {options.map((option) => (
            <Fragment key={option.value}>
              <button
                type="button"
                role="option"
                aria-selected={option.value === value}
                className="omni-select__option"
                onClick={() => select(option.value)}
              >
                {option.prefix}
                <span className="omni-select__value">{option.label}</span>
                {option.meta !== undefined && <span className="omni-select__meta">{option.meta}</span>}
                {option.value === value && <Icon name="check" size={14} className="omni-select__check" />}
              </button>
              {option.divider && <span className="omni-select__divider" role="separator" />}
            </Fragment>
          ))}
        </div>
      )}
    </div>
  )
}

export default Select
