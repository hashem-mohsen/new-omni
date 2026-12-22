// =============================================================
// QR storage API – MOCK for now (UI only, decision 2026-12-20)
//   getQrStorage()          → { addonActive, storage: 'local' | 'mysql' | 'mongodb' }
//   saveQrStorage(storage)  → the saved settings
//   activateQrAddon()       → the saved settings (add-on on)
// get_web_pvt already returns `qr_storage` – wire it here (with
// update_embed_config) once the add-on endpoints are known.
// =============================================================
const respond = (value, delay = 300) => new Promise((resolve) => setTimeout(() => resolve(structuredClone(value)), delay))

let db = { addonActive: true, storage: 'local' }

export const getQrStorage = () => respond(db)

export function saveQrStorage(storage) {
  db = { ...db, storage }
  return respond(db, 500)
}

export function activateQrAddon() {
  db = { ...db, addonActive: true }
  return respond(db, 500)
}
