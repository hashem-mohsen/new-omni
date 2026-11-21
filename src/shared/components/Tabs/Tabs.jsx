// =============================================================
// <Tabs /> – underlined tab row (tab list only – you render the panel)
//   <Tabs
//     label="Platforms"
//     value="whatsapp"
//     items={[{ value: 'whatsapp', label: 'WhatsApp', description: '5 of 9 selected', icon: <PlatformMark …/> }]}
//     onChange={setPlatform}
//     panelId="accounts-panel"       // id of the element the tabs control
//   />
// Keyboard: ←/→ (mirrored in RTL), Home/End move between tabs.
// =============================================================
import './Tabs.scss'

function Tabs({ label, items, value, onChange, panelId, className = '' }) {
  const handleKeyDown = (event) => {
    const rtl = document.documentElement.dir === 'rtl'
    const index = items.findIndex((item) => item.value === value)
    const targets = {
      ArrowRight: index + (rtl ? -1 : 1),
      ArrowLeft: index + (rtl ? 1 : -1),
      Home: 0,
      End: items.length - 1,
    }
    if (!(event.key in targets)) return
    event.preventDefault()
    const next = items[(targets[event.key] + items.length) % items.length]
    onChange(next.value)
    event.currentTarget.querySelector(`[data-value="${next.value}"]`)?.focus()
  }

  return (
    <div className={`omni-tabs ${className}`} role="tablist" aria-label={label} onKeyDown={handleKeyDown}>
      {items.map((item) => {
        const selected = item.value === value
        return (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={selected}
            aria-controls={panelId}
            tabIndex={selected ? 0 : -1}
            data-value={item.value}
            className="omni-tabs__tab"
            onClick={() => onChange(item.value)}
          >
            {item.icon}
            <span className="omni-tabs__text">
              <span className="omni-tabs__label">{item.label}</span>
              {item.description && <span className="omni-tabs__description">{item.description}</span>}
            </span>
          </button>
        )
      })}
    </div>
  )
}

export default Tabs
