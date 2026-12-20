// =============================================================
// useUnsavedChanges – keep the user on a page that has unsaved changes
// -------------------------------------------------------------
//   const guard = useUnsavedChanges(dirty)
//   …
//   {guard.blocked && <UnsavedChangesDialog name={…} onStay={guard.stay} onDiscard={guard.leave} />}
//   after a successful save:  guard.allow(() => navigate('/list'))
// While `dirty`:
//   • every in-app navigation (links, sidebar, navigate(), browser back) is
//     held and `blocked` turns true – `leave()` continues it, `stay()` cancels it
//   • closing / reloading the tab shows the browser's own "Leave site?" prompt
// `allow(fn)` runs `fn` with the guard off (navigate after saving).
// Needs the data router (createBrowserRouter in main.jsx).
// =============================================================
import { useCallback, useEffect, useRef } from 'react'
import { useBlocker } from 'react-router-dom'

export function useUnsavedChanges(dirty) {
  const dirtyRef = useRef(dirty)
  const bypassRef = useRef(false)

  useEffect(() => {
    dirtyRef.current = dirty
  }, [dirty])

  const shouldBlock = useCallback(
    ({ currentLocation, nextLocation }) => !bypassRef.current && dirtyRef.current && currentLocation.pathname !== nextLocation.pathname,
    [],
  )
  const blocker = useBlocker(shouldBlock)

  useEffect(() => {
    if (!dirty) return undefined
    const warn = (event) => {
      event.preventDefault()
      event.returnValue = ''
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  const stay = useCallback(() => blocker.reset?.(), [blocker])
  const leave = useCallback(() => blocker.proceed?.(), [blocker])
  const allow = useCallback((fn) => {
    bypassRef.current = true
    fn()
  }, [])

  return { blocked: blocker.state === 'blocked', stay, leave, allow }
}
