// =============================================================
// authToken – the signed-in user's API token (localStorage)
// -------------------------------------------------------------
//   setAuthToken(token)   after sign-in / sign-up
//   clearAuthToken()      sign out, or the API answered 401
//   getAuthToken()        token for the next request ('' = signed out)
//   subscribeAuthToken(fn) → unsubscribe   (SessionProvider re-renders)
// createTokenStore(key) makes another, separate token with the same API
// (the admin panel keeps its own – features/admin/adminSession.js).
// =============================================================
import { STORAGE_KEYS } from '@/config/app.config'
import { storage } from '@/shared/utils/storage'

export function createTokenStore(key) {
  const listeners = new Set()
  const get = () => storage.get(key, '')
  const notify = () => {
    const token = get()
    listeners.forEach((listener) => listener(token))
  }

  return {
    get,
    set(token) {
      storage.set(key, token)
      notify()
    },
    clear() {
      storage.remove(key)
      notify()
    },
    subscribe(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
  }
}

const userToken = createTokenStore(STORAGE_KEYS.authToken)

export const getAuthToken = userToken.get
export const setAuthToken = userToken.set
export const clearAuthToken = userToken.clear
export const subscribeAuthToken = userToken.subscribe
