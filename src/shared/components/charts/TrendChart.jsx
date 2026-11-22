// =============================================================
// <TrendChart /> – line/area chart over time with a hover tooltip
// -------------------------------------------------------------
//   <TrendChart
//     data={[{ day: 0, successful: 980, failed: 32 }, …]}
//     xLabel={(row) => 'Mon'}          (return null to skip a label)
//     tooltipLabel={(row) => 'Mon 12:00'}  (optional, defaults to xLabel)
//     series={[
//       { key: 'successful', label: 'Successful', variant: 'area' },
//       { key: 'failed', label: 'Failed', variant: 'dashed', tone: 'negative' },
//     ]}
//     formatValue={(v) => …}  formatTick={(v) => …}
//   />
// - Drawn at real pixel size (useElementSize) → crisp text & lines.
// - One y-axis, recessive grid, soft wavy curves (wavyPath).
// - Hover / touch: crosshair + dots + tooltip with every series value.
// - Always left→right (time), also in Arabic.
// Colors come from --omni-chart-* tokens (see TrendChart.scss).
// =============================================================
import { useId, useState } from 'react'
import { useElementSize } from '@/shared/hooks/useElementSize'
import { areaPath, linearScale, niceTicks, svgId, wavyPath } from './chartUtils'
import './TrendChart.scss'

const PAD = { top: 10, right: 12, bottom: 26, left: 36 }

function TrendChart({ data, series, xLabel, tooltipLabel = xLabel, formatValue = String, formatTick = String, height = 220, label }) {
  const [ref, { width }] = useElementSize()
  const [hoverIndex, setHoverIndex] = useState(null)
  const gradientId = svgId(useId())

  const innerW = Math.max(width - PAD.left - PAD.right, 0)
  const baseline = height - PAD.bottom
  const ticks = niceTicks(Math.max(...data.flatMap((row) => series.map((s) => row[s.key]))))
  const x = linearScale([0, data.length - 1], [PAD.left, PAD.left + innerW])
  const y = linearScale([0, ticks.at(-1)], [baseline, PAD.top])

  const lines = series.map((s) => {
    const points = data.map((row, i) => ({ x: x(i), y: y(row[s.key]) }))
    return { ...s, points, d: wavyPath(points) }
  })

  // Nearest data index to the pointer
  const handlePointer = (event) => {
    const box = event.currentTarget.getBoundingClientRect()
    const px = event.clientX - box.left
    const index = Math.round(((px - PAD.left) / (innerW || 1)) * (data.length - 1))
    setHoverIndex(Math.min(Math.max(index, 0), data.length - 1))
  }

  const hoverX = hoverIndex === null ? 0 : x(hoverIndex)
  const tooltipOnLeft = hoverX > width * 0.6

  return (
    <div className="omni-trend" ref={ref} dir="ltr">
      {width > 0 && (
        <svg
          width={width}
          height={height}
          role="img"
          aria-label={label}
          onPointerMove={handlePointer}
          onPointerDown={handlePointer}
          onPointerLeave={() => setHoverIndex(null)}
        >
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" className="omni-trend__area-top" />
              <stop offset="1" className="omni-trend__area-bottom" />
            </linearGradient>
          </defs>

          {/* Grid + y-axis labels */}
          {ticks.map((tick) => (
            <g key={tick}>
              <line
                className="omni-trend__grid"
                x1={PAD.left}
                x2={PAD.left + innerW}
                y1={y(tick)}
                y2={y(tick)}
              />
              <text className="omni-trend__tick" x={PAD.left - 8} y={y(tick)} textAnchor="end" dominantBaseline="middle">
                {formatTick(tick)}
              </text>
            </g>
          ))}

          {/* X-axis labels */}
          {data.map((row, i) => {
            const text = xLabel(row)
            return (
              text != null && (
                <text key={i} className="omni-trend__tick" x={x(i)} y={height - 6} textAnchor="middle">
                  {text}
                </text>
              )
            )
          })}

          {/* Series: areas first, lines on top */}
          {lines
            .filter((s) => s.variant === 'area')
            .map((s) => (
              <path key={`${s.key}-area`} d={areaPath(s.d, s.points, baseline)} fill={`url(#${gradientId})`} />
            ))}
          {lines.map((s) => (
            <path
              key={s.key}
              d={s.d}
              className={`omni-trend__line omni-trend__line--${s.tone ?? 'primary'} ${s.variant === 'dashed' ? 'is-dashed' : ''}`}
            />
          ))}

          {/* Hover layer */}
          {hoverIndex !== null && (
            <g aria-hidden="true">
              <line className="omni-trend__crosshair" x1={hoverX} x2={hoverX} y1={PAD.top} y2={baseline} />
              {lines.map((s) => (
                <circle
                  key={s.key}
                  className={`omni-trend__dot omni-trend__dot--${s.tone ?? 'primary'}`}
                  cx={s.points[hoverIndex].x}
                  cy={s.points[hoverIndex].y}
                  r="4"
                />
              ))}
            </g>
          )}
        </svg>
      )}

      {hoverIndex !== null && (
        <div
          className={`omni-trend__tooltip ${tooltipOnLeft ? 'is-left' : ''}`}
          style={{ '--omni-tooltip-x': `${hoverX}px` }}
          aria-hidden="true"
        >
          <div className="omni-trend__tooltip-title">{tooltipLabel(data[hoverIndex])}</div>
          {series.map((s) => (
            <div key={s.key} className="omni-trend__tooltip-row">
              <span className={`omni-trend__swatch omni-trend__swatch--${s.tone ?? 'primary'}`} />
              <span className="omni-trend__tooltip-label">{s.label}</span>
              <span className="omni-trend__tooltip-value">{formatValue(data[hoverIndex][s.key])}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default TrendChart
