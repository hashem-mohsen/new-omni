// =============================================================
// <Sparkline /> – tiny trend line with a soft fill (KPI cards)
// -------------------------------------------------------------
//   <Sparkline data={[4, 6, 5, 8]} />
// Color = currentColor (set --omni-chart-line on a parent via CSS).
// Decorative: the card's number + delta already tell the story.
// =============================================================
import { useId } from 'react'
import { areaPath, linePath, linearScale, svgId } from './chartUtils'

function Sparkline({ data, width = 100, height = 30, className = '' }) {
  const gradientId = svgId(useId())
  if (!data?.length) return null

  const x = linearScale([0, data.length - 1], [1, width - 1])
  const y = linearScale([Math.min(...data), Math.max(...data)], [height - 2, 2])
  const points = data.map((value, i) => ({ x: x(i), y: y(value) }))
  const line = linePath(points)

  return (
    <svg
      className={`omni-sparkline ${className}`}
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="currentColor" stopOpacity="0.28" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={areaPath(line, points, height)} fill={`url(#${gradientId})`} />
      <path d={line} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  )
}

export default Sparkline
