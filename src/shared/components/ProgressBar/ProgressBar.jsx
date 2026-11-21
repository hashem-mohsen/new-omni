// =============================================================
// <ProgressBar /> – thin horizontal bar
//   <ProgressBar value={36} label="18 days left" />          accent (blue)
//   <ProgressBar value={88} tone="amber" />                   gold = "live now"
// value: 0–100. `label` is read by screen readers (role="progressbar").
// =============================================================
import './ProgressBar.scss'

function ProgressBar({ value, tone = 'accent', label, className = '' }) {
  const clamped = Math.min(100, Math.max(0, value))

  return (
    <span
      className={`omni-progress-bar omni-progress-bar--${tone} ${className}`}
      role="progressbar"
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
    >
      <span style={{ width: `${clamped}%` }} />
    </span>
  )
}

export default ProgressBar
