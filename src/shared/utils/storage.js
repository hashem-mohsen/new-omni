// =============================================================
// storage – safe localStorage wrapper (JSON in / JSON out)
// -------------------------------------------------------------
// localStorage can throw (private mode, blocked cookies, full quota),
// so every read/write goes through here instead of being try/catch-ed
// in each feature.
//   storage.get('omni-theme', 'system')   → saved value or the fallback
//   storage.set('omni-theme', 'dark')
//   storage.remove('omni-auth-token')
// =============================================================
export const storage = {
  get(key, fallback = null) {
    try {
      const raw = localStorage.getItem(key)
      return raw === null ? fallback : JSON.parse(raw)
    } catch {
      return fallback
    }
  },

  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      /* storage unavailable – the value just won't persist */
    }
  },

  remove(key) {
    try {
      localStorage.removeItem(key)
    } catch {
      /* storage unavailable – nothing was saved */
    }
  },
}
