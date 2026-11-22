// =============================================================
// Tiny chart helpers (pure functions – no React, no library)
// =============================================================

// Map a value from [d0, d1] to [r0, r1]
export function linearScale([d0, d1], [r0, r1]) {
  const span = d1 - d0 || 1
  return (value) => r0 + ((value - d0) / span) * (r1 - r0)
}

// Straight segments: "M x,y L x,y …"
export function linePath(points) {
  return points.map((p, i) => `${i ? 'L' : 'M'}${p.x},${p.y}`).join(' ')
}

// Smooth curve through the points that never overshoots them
// (monotone cubic – a dip in the data never turns into a fake bump).
export function smoothPath(points) {
  const n = points.length
  if (n < 3) return linePath(points)

  const dx = []
  const slope = []
  for (let i = 0; i < n - 1; i++) {
    dx[i] = points[i + 1].x - points[i].x
    slope[i] = (points[i + 1].y - points[i].y) / dx[i]
  }

  // Tangent at each point
  const tangent = [slope[0]]
  for (let i = 1; i < n - 1; i++) {
    tangent[i] = slope[i - 1] * slope[i] <= 0 ? 0 : (slope[i - 1] + slope[i]) / 2
  }
  tangent[n - 1] = slope[n - 2]

  // Limit tangents so each segment stays monotone
  for (let i = 0; i < n - 1; i++) {
    if (slope[i] === 0) {
      tangent[i] = 0
      tangent[i + 1] = 0
      continue
    }
    const a = tangent[i] / slope[i]
    const b = tangent[i + 1] / slope[i]
    const sum = a * a + b * b
    if (sum > 9) {
      const k = 3 / Math.sqrt(sum)
      tangent[i] = k * a * slope[i]
      tangent[i + 1] = k * b * slope[i]
    }
  }

  let d = `M${points[0].x},${points[0].y}`
  for (let i = 0; i < n - 1; i++) {
    const h = dx[i] / 3
    const p0 = points[i]
    const p1 = points[i + 1]
    d += ` C${p0.x + h},${p0.y + tangent[i] * h} ${p1.x - h},${p1.y - tangent[i + 1] * h} ${p1.x},${p1.y}`
  }
  return d
}

// Soft, wavy curve (Catmull-Rom → cubic Bézier). Unlike smoothPath it may
// bulge slightly past a point, which gives the rounded peaks of the Figma chart.
// tension: 0 = straight lines … 1 = very loose (0.5 is the classic look)
export function wavyPath(points, tension = 0.5) {
  if (points.length < 3) return linePath(points)

  const k = tension / 3
  let d = `M${points[0].x},${points[0].y}`
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i]
    const p1 = points[i]
    const p2 = points[i + 1]
    const p3 = points[i + 2] ?? p2
    d += ` C${p1.x + (p2.x - p0.x) * k},${p1.y + (p2.y - p0.y) * k} ${p2.x - (p3.x - p1.x) * k},${p2.y - (p3.y - p1.y) * k} ${p2.x},${p2.y}`
  }
  return d
}

// Close a line path down to the baseline → area path
export function areaPath(line, points, baseline) {
  return `${line} L${points.at(-1).x},${baseline} L${points[0].x},${baseline} Z`
}

// Round the max up to a "nice" number and return evenly spaced ticks
// e.g. max 1690 → [0, 500, 1000, 1500, 2000]
export function niceTicks(max, count = 4) {
  if (max <= 0) return [0, 1]
  const rough = max / count
  const magnitude = 10 ** Math.floor(Math.log10(rough))
  const step = [1, 2, 2.5, 5, 10].map((m) => m * magnitude).find((s) => s >= rough)
  const top = Math.ceil(max / step) * step
  return Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step)
}

// useId() returns ids like ":r1:" – not safe inside url(#…)
export const svgId = (id) => id.replace(/[^a-zA-Z0-9_-]/g, '')
