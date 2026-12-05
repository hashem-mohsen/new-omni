// =============================================================
// useDraft – a settings form that is saved as a whole (General, Notifications)
//   const general = useDraft(getWorkspace, saveWorkspace)
//   general.value        current values (the draft, else the saved ones)
//   general.update(patch | (values) => next)
//   general.dirty        true when the draft differs from what is saved
//   general.discard() / await general.save()
// Drives the header "Save changes" button and the unsaved-changes bar (S-03).
// =============================================================
import { useState } from 'react'
import { useApiData } from '@/shared/hooks/useApiData'
import { sameValue } from '../settings.utils'

export function useDraft(fetcher, saver) {
  const { data, error, reload } = useApiData(fetcher)
  // What the server returned on the last save (newer than `data`)
  const [saved, setSaved] = useState(null)
  const [draft, setDraft] = useState(null)
  const [saving, setSaving] = useState(false)

  const base = saved ?? data
  const value = draft ?? base
  const dirty = draft !== null && base !== null && !sameValue(draft, base)

  const update = (patch) => setDraft((current) => {
    const values = current ?? base
    return typeof patch === 'function' ? patch(values) : { ...values, ...patch }
  })

  const discard = () => setDraft(null)

  const save = async () => {
    setSaving(true)
    try {
      setSaved(await saver(draft))
      setDraft(null)
    } finally {
      setSaving(false)
    }
  }

  return { value, error, reload, dirty, saving, update, discard, save }
}
