// =============================================================
// useCooldown – seconds left before "Resend" works again (GAP-016)
//   const [seconds, start] = useCooldown()   start() → 30, 29, … 0
// Used by the forgot-password screens (workspace + admin).
// =============================================================
import { useEffect, useState } from 'react'

const RESEND_SECONDS = 30

export function useCooldown(duration = RESEND_SECONDS) {
  const [seconds, setSeconds] = useState(0)

  useEffect(() => {
    if (!seconds) return undefined
    const timer = setTimeout(() => setSeconds((value) => value - 1), 1000)
    return () => clearTimeout(timer)
  }, [seconds])

  return [seconds, () => setSeconds(duration)]
}
