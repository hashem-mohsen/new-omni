// =============================================================
// <FormsProvider /> – loads the WhatsApp forms once and shares them
// (see formsStore.js). Same pattern as CallsProvider.
// It also runs "Syncing with Meta" (W-08): the steps are timed here, so the
// sync keeps going after its dialog is closed and the success toast
// ("Form synced with Meta" · Send in a chat → Inbox) shows from any page.
// The dialog itself is rendered here too, so it shows over any forms page.
// =============================================================
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { useApiData } from '@/shared/hooks/useApiData'
import { useToast } from '@/shared/components/Toast/toastStore'
import SyncDialog from './components/SyncDialog'
import { FormsContext } from './formsStore'
import * as formsApi from './forms.api'

const EMPTY = []
const HIGHLIGHT_MS = 4000
// Step 1 "Checking fields" → 2 "Sending form to Meta" → 3 "Ready to send" → done
const STEP_TIMES = [900, 2300, 3100]

function FormsProvider({ children }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const toast = useToast()
  const { data, error, reload } = useApiData(formsApi.getForms)
  const [localForms, setLocalForms] = useState(null)
  const [localSubmissions, setLocalSubmissions] = useState(null)
  const [sync, setSync] = useState(null)
  const [highlightId, setHighlightId] = useState(null)
  const timers = useRef([])

  const forms = localForms ?? data?.forms ?? EMPTY
  const submissions = localSubmissions ?? data?.submissions ?? EMPTY
  const changeForms = useCallback((update) => setLocalForms((current) => update(current ?? data?.forms ?? EMPTY)), [data])

  const saveForm = useCallback(
    async (form) => {
      const saved = await formsApi.saveForm({ ...form, updatedAt: new Date().toISOString() })
      changeForms((list) => (list.some((item) => item.id === saved.id) ? list.map((item) => (item.id === saved.id ? saved : item)) : [saved, ...list]))
      return saved
    },
    [changeForms],
  )

  const deleteForm = useCallback(
    async (id) => {
      await formsApi.deleteForm(id)
      changeForms((list) => list.filter((item) => item.id !== id))
      setLocalSubmissions((current) => (current ?? data?.submissions ?? EMPTY).filter((item) => item.formId !== id))
    },
    [changeForms, data],
  )

  const highlight = useCallback((id) => {
    setHighlightId(id)
    timers.current.push(setTimeout(() => setHighlightId((current) => (current === id ? null : current)), HIGHLIGHT_MS))
  }, [])

  const startSync = useCallback(
    // Takes the form (not an id) so a form saved a moment ago can sync too
    (form) => {
      const { id } = form
      setSync({ formId: id, name: form.name, accountId: form.accountId, step: 0, open: true })
      const advance = (step) => setSync((current) => (current?.formId === id ? { ...current, step } : current))
      timers.current.push(setTimeout(() => advance(1), STEP_TIMES[0]))
      timers.current.push(setTimeout(() => advance(2), STEP_TIMES[1]))
      timers.current.push(
        setTimeout(async () => {
          await formsApi.syncForm(id)
          changeForms((list) => list.map((item) => (item.id === id ? { ...item, status: 'synced', updatedAt: new Date().toISOString() } : item)))
          setSync((current) => (current?.formId === id ? null : current))
          highlight(id)
          toast(t('forms.sync.doneTitle'), {
            tone: 'dark',
            description: t('forms.sync.doneText', { name: form.name }),
            action: { label: t('forms.sync.sendInChat'), onClick: () => navigate('/inbox') },
          })
        }, STEP_TIMES[2]),
      )
    },
    [changeForms, highlight, toast, t, navigate],
  )

  const closeSync = useCallback(() => setSync((current) => (current ? { ...current, open: false } : current)), [])

  useEffect(() => {
    const list = timers.current
    return () => list.forEach(clearTimeout)
  }, [])

  const value = useMemo(
    () => ({
      ready: Boolean(data),
      error,
      reload,
      forms,
      submissions,
      accounts: data?.accounts ?? EMPTY,
      saveForm,
      deleteForm,
      sync,
      startSync,
      closeSync,
      highlightId,
    }),
    [data, error, reload, forms, submissions, saveForm, deleteForm, sync, startSync, closeSync, highlightId],
  )

  const accounts = data?.accounts ?? EMPTY

  return (
    <FormsContext.Provider value={value}>
      {children}
      {sync?.open && <SyncDialog sync={sync} account={accounts.find((item) => item.id === sync.accountId)?.name} onClose={closeSync} />}
    </FormsContext.Provider>
  )
}

export default FormsProvider
