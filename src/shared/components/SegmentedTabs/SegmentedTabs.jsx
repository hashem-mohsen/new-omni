// =============================================================
// <SegmentedTabs /> – pill switcher on a grey track, with counts
//   <SegmentedTabs
//     label="Filter by status"
//     value="all"
//     items={[{ value: 'all', label: 'All', count: 8 }, …]}
//     onChange={setStatus}
//   />
// Figma "StatusFilter": track #F7F7F9, radius 10, padding 4, gap 2;
// item 32px, radius 7, padding-x 12, gap 6; active = white + 1px border.
// Behaves like a radio group: ←/→ move + select (mirrored in RTL).
// =============================================================
import './SegmentedTabs.scss'

function SegmentedTabs({ label, items, value, onChange, className = '' }) {
  const handleKeyDown = (event) => {
    const rtl = document.documentElement.dir === 'rtl'
    const steps = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 }
    if (!(event.key in steps)) return
    event.preventDefault()
    const index = items.findIndex((item) => item.value === value)
    const next = items[(index + steps[event.key] + items.length) % items.length]
    onChange(next.value)
    event.currentTarget.querySelector(`[data-value="${next.value}"]`)?.focus()
  }

  return (
    <div className={`omni-segmented ${className}`} role="radiogroup" aria-label={label} onKeyDown={handleKeyDown}>
      {items.map((item) => {
        const checked = item.value === value
        return (
          <button
            key={item.value}
            type="button"
            role="radio"
            aria-checked={checked}
            tabIndex={checked ? 0 : -1}
            data-value={item.value}
            className="omni-segmented__item"
            onClick={() => onChange(item.value)}
          >
            {item.label}
            {item.count !== undefined && <span className="omni-segmented__count">{item.count}</span>}
          </button>
        )
      })}
    </div>
  )
}

export default SegmentedTabs
