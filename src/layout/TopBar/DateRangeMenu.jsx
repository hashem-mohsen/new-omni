// =============================================================
// Date-range picker: "📅 Last 30 days ⌄" + a small menu
// Pass it to <TopBar actions={…} />. Options default to 7 / 30 / 90 days.
// `label` (optional) replaces "Last 30 days" on the button, e.g. the dates
// "Oct 18 – Nov 16, 2026" (Lead Sources) – the chevron then points to the end.
// Closes on: picking an option, clicking outside, or Esc.
// Keyboard: ↑/↓ move between options inside the open menu.
// =============================================================
import { useTranslation } from 'react-i18next'
import Icon from '@/shared/components/Icon/Icon'
import { handleListKeys, usePopover } from '@/shared/hooks/usePopover'

function DateRangeMenu({ value, options = [7, 30, 90], onChange, label }) {
  const { t } = useTranslation()
  const { open, toggle, close, rootRef, triggerRef } = usePopover({ focusSelector: '[aria-checked="true"]' })

  const select = (days) => {
    onChange(days)
    close()
  }

  return (
    <div className="omni-range" ref={rootRef}>
      <button
        ref={triggerRef}
        type="button"
        className="omni-topbar__btn"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`${t('topbar.range.label')}: ${t('topbar.range.last', { count: value })}`}
        onClick={toggle}
      >
        <Icon name="calendar" size={16} />
        <span>{label ?? t('topbar.range.last', { count: value })}</span>
        {label ? (
          <Icon name="chevron-right" size={14} flipRtl className="omni-range__chevron" />
        ) : (
          <Icon name="chevron-down" size={16} className={`omni-range__chevron ${open ? 'is-open' : ''}`} />
        )}
      </button>

      {open && (
        <div
          className="omni-range__menu"
          role="menu"
          aria-label={t('topbar.range.label')}
          onKeyDown={(event) => handleListKeys(event, '[role="menuitemradio"]')}
        >
          {options.map((days) => (
            <button
              key={days}
              type="button"
              role="menuitemradio"
              aria-checked={days === value}
              className="omni-range__option"
              onClick={() => select(days)}
            >
              {t('topbar.range.last', { count: days })}
              {days === value && <Icon name="check" size={14} />}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export default DateRangeMenu
