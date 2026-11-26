// =============================================================
// authToken – the signed-in user's API token (localStorage)
// -------------------------------------------------------------
//   setAuthToken(token)   after sign-in / sign-up
//   clearAuthToken()      sign out, or the API answered 401
//   getAuthToken()        token for the next request ('' = signed out)
//   subscribeAuthToken(fn) → unsubscribe   (SessionProvider re-renders)
// =============================================================
import { STORAGE_KEYS } from '@/config/app.config'
import { storage } from '@/shared/utils/storage'

const listeners = new Set()

export function getAuthToken() {
  return storage.get(STORAGE_KEYS.authToken, '')
}

function notify() {
  const token = getAuthToken()
  listeners.forEach((listener) => listener(token))
}

export function setAuthToken(token) {
  storage.set(STORAGE_KEYS.authToken, token)
  notify()
}

export function clearAuthToken() {
  storage.remove(STORAGE_KEYS.authToken)
  notify()
}

export function subscribeAuthToken(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
