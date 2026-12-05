// =============================================================
// Date-range picker: "📅 Last 30 days ⌄" + presets and a calendar
// (Figma "Reports — Date range picker open"). Pass it to <TopBar actions={…} />.
//   const [range, setRange] = useState(DEFAULT_DATE_RANGE)   // see dateRange.js
//   <DateRangeMenu value={range} onChange={setRange} />
// value: { preset, start, end } – rangeDays(range) gives the number of days.
// `label` (optional) replaces the button text, e.g. the dates
// "Oct 18 – Nov 16, 2026" (Lead Sources) – the chevron then points to the end.
// Panel (463 wide, radius 14, padding 8, gap 8):
//   presets (160): Today · Last 7 days · Last 30 days · This month ·
//                  Last month · Custom range – a preset applies at once
//   calendar: ‹ November 2026 › · Mo…Su · days (36 × 28, radius 8);
//             first click = start, second = end; future days disabled
//   footer: "Nov 20 – Nov 30, 2026 · 11 days" · Apply (custom range)
// Closes on: picking a preset, Apply, clicking outside, or Esc.
// =============================================================
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import Icon from '@/shared/components/Icon/Icon'
import Button from '@/shared/components/Button/Button'
import { useFormat } from '@/shared/hooks/useFormat'
import { usePopover } from '@/shared/hooks/usePopover'
import { daysBetween, fromISODate, toISODate, today } from '@/shared/utils/date'
import { DATE_PRESETS, customRange, presetRange } from './dateRange'

// Monday-first grid of one month: "YYYY-MM-DD" or null for the blanks
function monthDays(year, month) {
  const first = new Date(year, month, 1)
  const blanks = (first.getDay() + 6) % 7
  const count = new Date(year, month + 1, 0).getDate()
  return [...Array(blanks).fill(null), ...Array.from({ length: count }, (_, i) => toISODate(new Date(year, month, i + 1)))]
}

function useRangeText() {
  const { t } = useTranslation()
  const { locale } = useFormat()
  return useMemo(() => {
    const full = new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric', year: 'numeric' })
    const dates = (start, end) => (start === end ? full.format(fromISODate(start)) : full.formatRange(fromISODate(start), fromISODate(end)))
    const label = (range) => (range.preset === 'custom' ? dates(range.start, range.end) : t(`topbar.range.presets.${range.preset}`))
    return { dates, label }
  }, [locale, t])
}

function Calendar({ draft, onPick }) {
  const { t } = useTranslation()
  const { locale } = useFormat()
  const now = today()
  // Opens on the month the range starts in (most of "Last 30 days" is visible)
  const anchor = fromISODate(draft.start)
  const [view, setView] = useState({ year: anchor.getFullYear(), month: anchor.getMonth() })

  const title = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(new Date(view.year, view.month, 1))
  // 2026-11-02 is a Monday → Mo…Su in the current language
  const weekdays = Array.from({ length: 7 }, (_, i) => new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(new Date(2026, 10, 2 + i)))
  const move = (offset) => setView(({ year, month }) => ({ year: new Date(year, month + offset, 1).getFullYear(), month: new Date(year, month + offset, 1).getMonth() }))
  const nextDisabled = toISODate(new Date(view.year, view.month + 1, 1)) > now

  return (
    <div className="omni-range__calendar">
      <div className="omni-range__month">
        <button type="button" aria-label={t('topbar.range.previousMonth')} onClick={() => move(-1)}>
          <Icon name="chevron-left" size={14} flipRtl />
        </button>
        <span aria-live="polite">{title}</span>
        <button type="button" aria-label={t('topbar.range.nextMonth')} disabled={nextDisabled} onClick={() => move(1)}>
          <Icon name="chevron-right" size={14} flipRtl />
        </button>
      </div>

      <div className="omni-range__grid" role="grid" aria-label={title}>
        {weekdays.map((day) => (
          <span key={day} className="omni-range__weekday" role="columnheader">
            {day}
          </span>
        ))}
        {monthDays(view.year, view.month).map((day, index) => {
          if (!day) return <span key={`blank-${index}`} />
          const end = draft.end ?? draft.start
          const isEdge = day === draft.start || day === draft.end
          const inRange = day > draft.start && day < end
          return (
            <button
              key={day}
              type="button"
              role="gridcell"
              aria-selected={isEdge || inRange}
              disabled={day > now}
              className={`omni-range__day ${isEdge ? 'is-edge' : ''} ${inRange ? 'is-between' : ''}`}
              onClick={() => onPick(day)}
            >
              {Number(day.slice(8))}
            </button>
          )
        })}
      </div>
    </div>
  )
}

function DateRangeMenu({ value, onChange, label }) {
  const { t } = useTranslation()
  const text = useRangeText()
  const { open, toggle, close, rootRef, triggerRef } = usePopover({ focusSelector: '[aria-checked="true"]' })
  // Custom selection in progress: { start, end | null }
  const [draft, setDraft] = useState(null)
  const [custom, setCustom] = useState(false)

  const current = text.label(value)
  const selection = draft ?? { start: value.start, end: value.end }
  const showCustom = custom || value.preset === 'custom'

  const openMenu = () => {
    setDraft(null)
    setCustom(false)
    toggle()
  }

  const pickPreset = (preset) => {
    onChange(presetRange(preset))
    close()
  }

  // First click = start, second = end (an earlier day starts again)
  const pickDay = (day) => {
    setCustom(true)
    setDraft((currentDraft) => {
      const base = currentDraft ?? { start: value.start, end: value.end }
      if (base.end === null && day >= base.start) return { start: base.start, end: day }
      return { start: day, end: null }
    })
  }

  const apply = () => {
    onChange(customRange(selection.start, selection.end))
    close()
  }

  const days = selection.end ? daysBetween(selection.start, selection.end) + 1 : null

  return (
    <div className="omni-range" ref={rootRef}>
      <button
        ref={triggerRef}
        type="button"
        className="omni-topbar__btn"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={`${t('topbar.range.label')}: ${current}`}
        onClick={openMenu}
      >
        <Icon name="calendar" size={16} />
        <span>{label ?? current}</span>
        {label ? (
          <Icon name="chevron-right" size={14} flipRtl className="omni-range__chevron" />
        ) : (
          <Icon name="chevron-down" size={16} className={`omni-range__chevron ${open ? 'is-open' : ''}`} />
        )}
      </button>

      {open && (
        <div className="omni-range__menu" role="dialog" aria-label={t('topbar.range.label')}>
          <div className="omni-range__presets" role="menu" aria-label={t('topbar.range.presetsLabel')}>
            {DATE_PRESETS.map((preset) => {
              const checked = !showCustom && value.preset === preset
              return (
                <button key={preset} type="button" role="menuitemradio" aria-checked={checked} className="omni-range__option" onClick={() => pickPreset(preset)}>
                  {t(`topbar.range.presets.${preset}`)}
                  {checked && <Icon name="check" size={14} />}
                </button>
              )
            })}
            <button type="button" role="menuitemradio" aria-checked={showCustom} className="omni-range__option" onClick={() => setCustom(true)}>
              {t('topbar.range.presets.custom')}
              {showCustom && <Icon name="check" size={14} />}
            </button>
          </div>

          <div className="omni-range__side">
            <Calendar draft={selection} onPick={pickDay} />
            <div className="omni-range__footer">
              <span className="omni-range__summary" aria-live="polite">
                {selection.end ? `${text.dates(selection.start, selection.end)} · ${t('topbar.range.days', { count: days })}` : t('topbar.range.pickEnd')}
              </span>
              <Button variant="primary" className="omni-range__apply" disabled={!showCustom || !selection.end} onClick={apply}>
                {t('topbar.range.apply')}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default DateRangeMenu
