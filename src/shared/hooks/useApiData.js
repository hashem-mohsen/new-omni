// =============================================================
// useApiData – load data from the API with loading / error / retry
// -------------------------------------------------------------
//   const { data, loading, error, reload } = useApiData(getOverview, { days: range })
// `fetcher(params, { signal })` must be a stable function (defined at module
// level, e.g. in a feature's *.api.js) that returns a promise.
// Changing `params` (compared by value) loads again; the previous request
// is cancelled. While loading, `data` keeps the last result.
// The request starts one tick after the effect runs, so React StrictMode's
// dev-only mount → unmount → mount sends it once instead of twice.
// =============================================================
import { useCallback, useEffect, useState } from 'react'

export function useApiData(fetcher, params = null) {
  const key = JSON.stringify(params)
  const [attempt, setAttempt] = useState(0)
  // `id` tells which request a result belongs to – loading = no result for the current one yet
  const id = `${key}#${attempt}`
  const [result, setResult] = useState({ id: null, data: null, error: null })

  useEffect(() => {
    const controller = new AbortController()
    const timer = setTimeout(() => {
      fetcher(JSON.parse(key), { signal: controller.signal })
        .then((data) => {
          if (!controller.signal.aborted) setResult({ id, data, error: null })
        })
        .catch((error) => {
          if (!controller.signal.aborted) setResult((current) => ({ id, data: current.data, error }))
        })
    })
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [fetcher, key, id])

  const reload = useCallback(() => setAttempt((count) => count + 1), [])
  const loading = result.id !== id

  return { data: result.data, loading, error: loading ? null : result.error, reload }
}
