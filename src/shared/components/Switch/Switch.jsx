// =============================================================
// <Switch /> – on/off toggle (Figma "Required answer": 36 × 20, navy when on)
//   <Switch checked={required} onChange={setRequired} label="Required answer" />
// `label` is shown on the start side; the whole row is clickable.
// Real <button role="switch">: Space / Enter toggle, screen readers announce it.
// =============================================================
import { useId } from 'react'
import './Switch.scss'

function Switch({ checked, onChange, label, disabled = false, className = '' }) {
  const id = useId()
  return (
    <div className={`omni-switch ${className}`}>
      {label && (
        <label htmlFor={id} className="omni-switch__label">
          {label}
        </label>
      )}
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        className="omni-switch__track"
        onClick={() => onChange(!checked)}
      >
        <span className="omni-switch__thumb" aria-hidden="true" />
      </button>
    </div>
  )
}

export default Switch
