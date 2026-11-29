// =============================================================
// <MultiSelect /> – pick several options; the picked ones show as chips
// -------------------------------------------------------------
//   <MultiSelect
//     id={id} aria-describedby={describedBy}      // from <FormField />
//     label="Labels"
//     placeholder="Choose labels"
//     value={['vip', 'interested']}
//     options={[{ value: 'vip', label: 'VIP', tone: 'amber' }, …]}
//     onChange={setLabels}                        // receives the new array
//   />
// Same field + menu look as <Select /> (Figma "Labels" field: 44px, chips
// inside, chevron on the end side). `option.tone` colours its chip
// (see <Chip tone>). Clicking an option toggles it; the menu stays open.
// Keyboard: ↑/↓/Home/End inside the open list, Esc closes.
// =============================================================
import { useId } from 'react'
import Icon from '@/shared/components/Icon/Icon'
import Chip from '@/shared/components/Chip/Chip'
import { handleListKeys, usePopover } from '@/shared/hooks/usePopover'
import '@/shared/components/Select/Select.scss'
import './MultiSelect.scss'

function MultiSelect({ id, label, placeholder, value, options, onChange, className = '', ...rest }) {
  const { open, toggle, rootRef, triggerRef } = usePopover({ focusSelector: '[role="option"]' })
  const listId = useId()
  const selected = options.filter((option) => value.includes(option.value))

  const toggleOption = (optionValue) =>
    onChange(value.includes(optionValue) ? value.filter((item) => item !== optionValue) : [...value, optionValue])

  return (
    <div className={`omni-select omni-select--field omni-multiselect ${className}`} ref={rootRef}>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        className="omni-select__button omni-multiselect__button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-label={`${label}: ${selected.map((option) => option.label).join(', ') || placeholder || ''}`}
        onClick={toggle}
        {...rest}
      >
        <span className="omni-multiselect__chips">
          {selected.length ? (
            selected.map((option) => (
              <Chip key={option.value} tone={option.tone ?? 'neutral'}>
                {option.label}
              </Chip>
            ))
          ) : (
            <span className="omni-multiselect__placeholder">{placeholder}</span>
          )}
        </span>
        <Icon name="chevron-down" size={16} className={`omni-select__chevron ${open ? 'is-open' : ''}`} />
      </button>

      {open && (
        <div
          id={listId}
          className="omni-select__menu omni-select__menu--start omni-select__menu--lg"
          role="listbox"
          aria-label={label}
          aria-multiselectable="true"
          onKeyDown={(event) => handleListKeys(event, '[role="option"]')}
        >
          {options.map((option) => {
            const checked = value.includes(option.value)
            return (
              <button
                key={option.value}
                type="button"
                role="option"
                aria-selected={checked}
                className="omni-select__option"
                onClick={() => toggleOption(option.value)}
              >
                <span className="omni-select__value">{option.label}</span>
                {checked && <Icon name="check" size={14} className="omni-select__check" />}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default MultiSelect
