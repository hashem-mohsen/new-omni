// =============================================================
// usePersistentState – useState that survives page reloads
// -------------------------------------------------------------
// Same API as useState, plus a localStorage key:
//   const [collapsed, setCollapsed] = usePersistentState('omni-sidebar-collapsed', false)
// =============================================================
import { useEffect, useState } from 'react'
import { storage } from '@/shared/utils/storage'

export function usePersistentState(key, initialValue) {
  // Read once on mount (lazy initializer)
  const [value, setValue] = useState(() => storage.get(key, initialValue))

  // Save on every change
  useEffect(() => {
    storage.set(key, value)
  }, [key, value])

  return [value, setValue]
}
