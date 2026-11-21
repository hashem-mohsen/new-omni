// =============================================================
// useElementSize – live width/height of an element
// -------------------------------------------------------------
//   const [ref, { width, height }] = useElementSize()
//   <div ref={ref}>…</div>
// Used by charts so the SVG is drawn at its real pixel size
// (text and line widths never get stretched).
// =============================================================
import { useEffect, useRef, useState } from 'react'

export function useElementSize() {
  const ref = useRef(null)
  const [size, setSize] = useState({ width: 0, height: 0 })

  useEffect(() => {
    const element = ref.current
    if (!element) return undefined

    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      setSize({ width, height })
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  return [ref, size]
}
