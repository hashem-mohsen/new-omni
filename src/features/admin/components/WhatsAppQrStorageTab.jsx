// =============================================================
// Channels › WhatsApp › QR storage (Figma "QR storage — Default / Changed /
// Add-on inactive") – UI only (qrStorage.api.js is a mock)
//   header: [Save changes] (enabled once another storage is picked)
//   "QR session storage" [✦ Add-on]
//   notice: info  "Where QR sessions are saved"          (nothing changed)
//           amber "Restart the service to apply"         (another storage picked)
//           amber "QR add-on isn't active" + [Activate add-on] (cards greyed)
//   3 radio cards (radius 14, padding 20, gap 12): Local · MySQL · MongoDB
// Leaving with an unsaved pick asks first.
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Button from '@/shared/components/Button/Button'
import EmptyState from '@/shared/components/EmptyState/EmptyState'
import Icon from '@/shared/components/Icon/Icon'
import Notice from '@/shared/components/Notice/Notice'
import UnsavedChangesDialog from '@/shared/components/UnsavedChangesDialog/UnsavedChangesDialog'
import { useToast } from '@/shared/components/Toast/toastStore'
import { useApiData } from '@/shared/hooks/useApiData'
import { useUnsavedChanges } from '@/shared/hooks/useUnsavedChanges'
import WhatsAppFrame from './WhatsAppFrame'
import { activateQrAddon, getQrStorage, saveQrStorage } from '../qrStorage.api'
import { QR_STORAGES } from '../whatsapp.utils'

function WhatsAppQrStorageTab() {
  const { t } = useTranslation()
  const toast = useToast()
  const { data, error, reload } = useApiData(getQrStorage)
  const [saved, setSaved] = useState(null)
  const [picked, setPicked] = useState(null)
  const [saving, setSaving] = useState(false)
  const [activating, setActivating] = useState(false)

  const settings = saved ?? data
  const storage = picked ?? settings?.storage
  const dirty = Boolean(settings && picked && picked !== settings.storage)
  const guard = useUnsavedChanges(dirty && !saving)
  const inactive = settings && !settings.addonActive

  const save = async () => {
    setSaving(true)
    try {
      setSaved(await saveQrStorage(storage))
      setPicked(null)
      toast(t('admin.whatsapp.qr.saved'))
    } finally {
      setSaving(false)
    }
  }

  const activate = async () => {
    setActivating(true)
    try {
      setSaved(await activateQrAddon())
      toast(t('admin.whatsapp.qr.activated'))
    } finally {
      setActivating(false)
    }
  }

  const notice = () => {
    if (inactive) {
      return (
        <Notice
          tone="warning"
          className="omni-admin-alert"
          icon="alert-circle"
          title={t('admin.whatsapp.qr.inactive.title')}
          action={
            <Button variant="primary" size="sm" loading={activating} onClick={activate}>
              {t('admin.whatsapp.qr.inactive.activate')}
            </Button>
          }
        >
          {t('admin.whatsapp.qr.inactive.text')}
        </Notice>
      )
    }
    if (dirty) {
      return (
        <Notice tone="warning" icon="alert-circle" className="omni-admin-alert" title={t('admin.whatsapp.qr.changed.title')}>
          {t('admin.whatsapp.qr.changed.text')}
        </Notice>
      )
    }
    return (
      <Notice tone="neutral" icon="info" title={t('admin.whatsapp.qr.info.title')} className="omni-admin-alert omni-admin-qr__info">
        {t('admin.whatsapp.qr.info.text')}
      </Notice>
    )
  }

  return (
    <WhatsAppFrame
      tab="qr-storage"
      busy={!settings && !error}
      actions={
        !inactive && (
          <Button variant="primary" size="lg" loading={saving} disabled={!dirty} onClick={save}>
            {t('admin.whatsapp.save')}
          </Button>
        )
      }
    >
      {!settings ? (
        <EmptyState icon={error ? 'alert-triangle' : 'database'} title={t(error ? 'admin.whatsapp.loadError' : 'admin.whatsapp.loading')}>
          {error && (
            <Button variant="primary" onClick={reload}>
              {t('admin.overview.retry')}
            </Button>
          )}
        </EmptyState>
      ) : (
        <section className="omni-admin-qr" aria-labelledby="omni-admin-qr-title">
          <h2 id="omni-admin-qr-title" className="omni-admin-qr__title">
            {t('admin.whatsapp.qr.title')}
            <span className="omni-admin-qr__addon">
              <Icon name="sparkles" size={11} />
              {t('admin.whatsapp.qr.addon')}
            </span>
          </h2>

          {notice()}

          <div className={`omni-admin-qr__options ${inactive ? 'is-inactive' : ''}`} role="radiogroup" aria-labelledby="omni-admin-qr-title">
            {QR_STORAGES.map((option) => {
              const checked = storage === option.id
              return (
                <label key={option.id} className={`omni-admin-qr__option ${checked ? 'is-checked' : ''}`}>
                  <input
                    type="radio"
                    name="qr-storage"
                    className="omni-admin-qr__radio"
                    value={option.id}
                    checked={checked}
                    disabled={inactive}
                    onChange={() => setPicked(option.id)}
                  />
                  <span className="omni-admin-qr__top">
                    <span className="omni-admin-qr__icon" aria-hidden="true">
                      <Icon name={option.icon} size={16} />
                    </span>
                    <span className="omni-admin-qr__dot" aria-hidden="true" />
                  </span>
                  <span className="omni-admin-qr__name">{t(`admin.whatsapp.qr.options.${option.id}.title`)}</span>
                  <span className="omni-admin-qr__description">{t(`admin.whatsapp.qr.options.${option.id}.text`)}</span>
                </label>
              )
            })}
          </div>
        </section>
      )}

      {guard.blocked && <UnsavedChangesDialog onStay={guard.stay} onDiscard={guard.leave} />}
    </WhatsAppFrame>
  )
}

export default WhatsAppQrStorageTab
