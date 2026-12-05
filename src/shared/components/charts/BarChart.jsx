// =============================================================
// <BarChart /> – grouped vertical bars over time with a hover tooltip
// -------------------------------------------------------------
//   <BarChart
//     data={[{ date: '2026-11-03', received: 620, sent: 410 }, …]}
//     series={[
//       { key: 'received', label: 'Received', tone: 'primary' },   // navy
//       { key: 'sent', label: 'Sent', tone: 'accent' },            // gold
//     ]}
//     xLabel={(row, i) => 'Nov 3'}      (return null to skip a label)
//     tooltipLabel={(row) => 'Nov 3, 2026'}  (optional, defaults to xLabel)
//     formatValue={(v) => …}
//     height={190}  label="Received and sent messages per day"
//   />
// Figma "Message volume" › Bar chart: 190 tall, 3 dashed grid lines, no
// y-axis labels, bars ≤ 12 wide with radius 3 on top, 4px between a pair.
// Drawn at real pixel size (useElementSize). Always left→right (time), also
// in Arabic. Grid / ticks / tooltip reuse the TrendChart styles.
// Tones: primary (--omni-primary) | accent (--omni-warning)
// =============================================================
import { useState } from 'react'
import { useElementSize } from '@/shared/hooks/useElementSize'
import { linearScale, niceTicks } from './chartUtils'
import './TrendChart.scss'
import './BarChart.scss'

const PAD = { top: 8, right: 4, bottom: 26, left: 4 }
const BAR_GAP = 4
const MAX_BAR = 12

function BarChart({ data, series, xLabel, tooltipLabel = xLabel, formatValue = String, height = 190, label }) {
  const [ref, { width }] = useElementSize()
  const [hoverIndex, setHoverIndex] = useState(null)

  const innerW = Math.max(width - PAD.left - PAD.right, 0)
  const baseline = height - PAD.bottom
  const max = niceTicks(Math.max(1, ...data.flatMap((row) => series.map((s) => row[s.key])))).at(-1)
  const y = linearScale([0, max], [baseline, PAD.top])
  const slot = data.length ? innerW / data.length : 0
  const bar = Math.max(2, Math.min(MAX_BAR, (slot * 0.6 - BAR_GAP * (series.length - 1)) / series.length))
  const groupW = bar * series.length + BAR_GAP * (series.length - 1)
  const center = (i) => PAD.left + slot * i + slot / 2

  const handlePointer = (event) => {
    const box = event.currentTarget.getBoundingClientRect()
    const index = Math.floor((event.clientX - box.left - PAD.left) / (slot || 1))
    setHoverIndex(index >= 0 && index < data.length ? index : null)
  }

  // Top-rounded bar (radius 3)
  const barPath = (x, top) => {
    const r = Math.min(3, bar / 2, baseline - top)
    return `M${x},${baseline}V${top + r}Q${x},${top} ${x + r},${top}H${x + bar - r}Q${x + bar},${top} ${x + bar},${top + r}V${baseline}Z`
  }

  const hoverX = hoverIndex === null ? 0 : center(hoverIndex)

  return (
    <div className="omni-trend omni-bars" ref={ref} dir="ltr">
      {width > 0 && (
        <svg width={width} height={height} role="img" aria-label={label} onPointerMove={handlePointer} onPointerDown={handlePointer} onPointerLeave={() => setHoverIndex(null)}>
          {[0, 0.5, 1].map((part) => (
            <line key={part} className="omni-trend__grid" x1={PAD.left} x2={PAD.left + innerW} y1={y(max * part)} y2={y(max * part)} />
          ))}

          {hoverIndex !== null && <rect className="omni-bars__hover" x={center(hoverIndex) - slot / 2} y={PAD.top} width={slot} height={baseline - PAD.top} rx="6" />}

          {data.map((row, i) =>
            series.map((s, si) => (
              <path key={`${i}-${s.key}`} className={`omni-bars__bar omni-bars__bar--${s.tone ?? 'primary'}`} d={barPath(center(i) - groupW / 2 + si * (bar + BAR_GAP), y(row[s.key]))} />
            )),
          )}

          {data.map((row, i) => {
            const text = xLabel(row, i)
            return (
              text != null && (
                <text key={i} className="omni-trend__tick" x={center(i)} y={height - 6} textAnchor="middle">
                  {text}
                </text>
              )
            )
          })}
        </svg>
      )}

      {hoverIndex !== null && (
        <div className={`omni-trend__tooltip ${hoverX > width * 0.6 ? 'is-left' : ''}`} style={{ '--omni-tooltip-x': `${hoverX}px` }} aria-hidden="true">
          <div className="omni-trend__tooltip-title">{tooltipLabel(data[hoverIndex], hoverIndex)}</div>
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

export default BarChart
