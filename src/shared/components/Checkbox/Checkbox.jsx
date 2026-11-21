// =============================================================
// <Checkbox /> – real <input type="checkbox"> with a custom box
//   <Checkbox checked={on} onChange={setOn} label="Select all" />
//   <Checkbox checked={on} onChange={setOn} aria-label="Select Nile Orders" />
//   <Checkbox checked={false} indeterminate onChange={…} />   "some selected" (–)
// onChange receives the boolean. Inside a <label> (e.g. <ChoiceCard />)
// omit `label` – the surrounding label names it.
// =============================================================
import { useEffect, useRef } from 'react'
import Icon from '@/shared/components/Icon/Icon'
import './Checkbox.scss'

function Checkbox({ checked, indeterminate = false, onChange, label, className = '', ...rest }) {
  const inputRef = useRef(null)

  // `indeterminate` only exists as a DOM property, not an HTML attribute
  useEffect(() => {
    if (inputRef.current) inputRef.current.indeterminate = indeterminate && !checked
  }, [indeterminate, checked])

  const box = (
    <span className="omni-checkbox__box">
      <input
        ref={inputRef}
        type="checkbox"
        checked={checked}
        aria-checked={indeterminate && !checked ? 'mixed' : undefined}
        onChange={(event) => onChange(event.target.checked)}
        {...rest}
      />
      <Icon name={indeterminate && !checked ? 'minus' : 'check'} size={11} className="omni-checkbox__check" />
    </span>
  )

  if (!label) return <span className={`omni-checkbox ${className}`}>{box}</span>

  return (
    <label className={`omni-checkbox ${className}`}>
      {box}
      <span>{label}</span>
    </label>
  )
}

export default Checkbox
