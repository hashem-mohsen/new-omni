// =============================================================
// <AdminBarChart /> – monthly bars, stacked when there are 2+ series
// (Figma "Company signups" / "Message volume" › Bars)
//   <AdminBarChart
//     data={[{ month: 0, paid: 4, trial: 3 }, …]}
//     series={[{ key: 'paid', label: 'Paid', tone: 'primary' }, { key: 'trial', label: 'Free trial', tone: 'accent' }]}
//     xLabel={(row) => 'Jan'}  formatValue={(v) => …}  label="…"
//   />
// Figma: 190 tall, bars ≤ 42 wide, radius 4 on top of each part, 2px
// between stacked parts, no grid; the tallest month fills the height.
// Separate from the shared <BarChart /> (grouped, thin bars) – decision
// 2026-12-16. Grid ticks / tooltip / colours reuse the shared chart styles.
// Always left → right (time), also in Arabic.
// =============================================================
import { useState } from 'react'
import { useElementSize } from '@/shared/hooks/useElementSize'
import '@/shared/components/charts/TrendChart.scss'
import '@/shared/components/charts/BarChart.scss'

const LABEL_SPACE = 24
const TOP_SPACE = 2
const MAX_BAR = 42
const PART_GAP = 2
const RADIUS = 4

// Rectangle with rounded top corners
function barPath(x, top, width, height) {
  const r = Math.min(RADIUS, width / 2, height)
  const bottom = top + height
  return `M${x},${bottom}V${top + r}Q${x},${top} ${x + r},${top}H${x + width - r}Q${x + width},${top} ${x + width},${top + r}V${bottom}Z`
}

function AdminBarChart({ data, series, xLabel, formatValue = String, height = 190, label }) {
  const [ref, { width }] = useElementSize()
  const [hoverIndex, setHoverIndex] = useState(null)

  const baseline = height - LABEL_SPACE
  const max = Math.max(1, ...data.map((row) => series.reduce((sum, s) => sum + row[s.key], 0)))
  const slot = data.length ? width / data.length : 0
  const bar = Math.max(4, Math.min(MAX_BAR, slot * 0.72))
  const center = (i) => slot * i + slot / 2

  const handlePointer = (event) => {
    const box = event.currentTarget.getBoundingClientRect()
    const index = Math.floor((event.clientX - box.left) / (slot || 1))
    setHoverIndex(index >= 0 && index < data.length ? index : null)
  }

  // Parts from the bottom up; each part's height is its share of the max
  const parts = (row) => {
    let bottom = baseline
    return series.flatMap((s) => {
      const full = (row[s.key] / max) * (baseline - TOP_SPACE)
      if (full <= 0) return []
      const gap = bottom < baseline ? PART_GAP : 0 // space above the part below
      const size = Math.max(full - gap, 1)
      const top = bottom - gap - size
      bottom = top
      return [{ key: s.key, tone: s.tone, top, size }]
    })
  }

  const hoverX = hoverIndex === null ? 0 : center(hoverIndex)

  return (
    <div className="omni-trend omni-admin-chart" ref={ref} dir="ltr">
      {width > 0 && (
        <svg width={width} height={height} role="img" aria-label={label} onPointerMove={handlePointer} onPointerDown={handlePointer} onPointerLeave={() => setHoverIndex(null)}>
          {data.map((row, i) =>
            parts(row).map((part) => (
              <path
                key={`${i}-${part.key}`}
                className={`omni-bars__bar omni-bars__bar--${part.tone ?? 'primary'} ${hoverIndex !== null && hoverIndex !== i ? 'is-dimmed' : ''}`}
                d={barPath(center(i) - bar / 2, part.top, bar, part.size)}
              />
            )),
          )}

          {data.map((row, i) => (
            <text key={i} className="omni-trend__tick" x={center(i)} y={height - 6} textAnchor="middle">
              {xLabel(row, i)}
            </text>
          ))}
        </svg>
      )}

      {hoverIndex !== null && (
        <div className={`omni-trend__tooltip ${hoverX > width * 0.6 ? 'is-left' : ''}`} style={{ '--omni-tooltip-x': `${hoverX}px` }} aria-hidden="true">
          <div className="omni-trend__tooltip-title">{xLabel(data[hoverIndex], hoverIndex)}</div>
          {series.map((s) => (
            <div key={s.key} className="omni-trend__tooltip-row">
              <span className={`omni-bars__swatch omni-bars__swatch--${s.tone ?? 'primary'}`} />
              <span className="omni-trend__tooltip-label">{s.label}</span>
              <span className="omni-trend__tooltip-value">{formatValue(data[hoverIndex][s.key])}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default AdminBarChart
