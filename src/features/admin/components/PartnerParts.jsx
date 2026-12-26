// =============================================================
// Website › Partners – parts (Figma "Website · Partners")
//   <PartnerLogosCard logos upload error onPick onDrop onDelete />
//       "Partner logos" [N logos] · grid: upload tile + logo cards · hint
//       – or "No partner logos yet" when there is nothing to show
//   <UploadTile upload error onPick onDrop />   204 × 138, dashed 4/4
//       idle "Upload logo" · uploading "Uploading… 64%" + bar + file name ·
//       error (red) title + text – clicking again picks another file
//   <LogoCard logo onDelete />   88px navy/50 logo area (image contained,
//       never cropped) · "Added 31 Mar 2026" · 🗑
//   <DeleteLogoDialog logo onDeleted onClose />
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Button from '@/shared/components/Button/Button'
import { FieldError } from '@/shared/components/FormField/FormField'
import Icon from '@/shared/components/Icon/Icon'
import IconButton from '@/shared/components/IconButton/IconButton'
import Modal from '@/shared/components/Modal/Modal'
import Panel from '@/shared/components/Panel/Panel'
import ProgressBar from '@/shared/components/ProgressBar/ProgressBar'
import { requestErrorKey } from '@/features/auth/auth.errors'
import { CardEmpty } from './AdminCard'
import { deleteBrandLogo } from '../admin.api'
import { useExpiryDate } from '../useExpiryDate'
import { mediaUrl } from '../pages.utils'

// upload = null | { name, progress }   error = null | { title, text }
function UploadTile({ upload, error, onPick, onDrop }) {
  const { t } = useTranslation()
  const [dragging, setDragging] = useState(false)
  const busy = Boolean(upload)
  const state = busy ? 'is-uploading' : error ? 'has-error' : ''

  return (
    <button
      type="button"
      className={`omni-admin-partners__upload ${state} ${dragging ? 'is-dragging' : ''}`}
      disabled={busy}
      onClick={onPick}
      onDragOver={(event) => {
        event.preventDefault()
        if (!busy) setDragging(true)
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(event) => {
        event.preventDefault()
        setDragging(false)
        if (!busy) onDrop(event.dataTransfer.files?.[0])
      }}
    >
      {busy ? (
        <>
          <Icon name="upload" size={16} />
          <strong>{t('admin.partners.uploading', { percent: Math.round(upload.progress) })}</strong>
          <ProgressBar value={upload.progress} tone="navy" label={t('admin.partners.uploadingLabel')} className="omni-admin-partners__bar" />
          <bdi className="omni-admin-partners__hint">{upload.name}</bdi>
        </>
      ) : error ? (
        <>
          <Icon name="alert-circle" size={16} />
          <strong role="alert">{error.title}</strong>
          <span className="omni-admin-partners__hint">{error.text}</span>
        </>
      ) : (
        <>
          <Icon name="upload" size={16} />
          <strong>{t('admin.partners.upload')}</strong>
          <span className="omni-admin-partners__hint">{t('admin.partners.rules')}</span>
        </>
      )}
    </button>
  )
}

function LogoCard({ logo, onDelete }) {
  const { t } = useTranslation()
  const day = useExpiryDate()
  const [broken, setBroken] = useState(false)
  const added = logo.createdAt ? t('admin.partners.added', { date: day(logo.createdAt) }) : t('admin.partners.logo')

  return (
    <li className="omni-admin-partners__card">
      <span className="omni-admin-partners__logo">
        {logo.filename && !broken ? (
          <img src={mediaUrl(logo.filename)} alt={t('admin.partners.logoAlt', { added })} loading="lazy" onError={() => setBroken(true)} />
        ) : (
          <Icon name="image" size={18} />
        )}
      </span>
      <span className="omni-admin-partners__meta">
        <span className="omni-admin-partners__name">{added}</span>
        <IconButton icon="trash" iconSize={15} label={t('admin.partners.delete.button')} className="omni-admin-partners__delete" onClick={() => onDelete(logo)} />
      </span>
    </li>
  )
}

export function PartnerLogosCard({ logos, upload, error, onPick, onDrop, onDelete }) {
  const { t } = useTranslation()
  const empty = logos.length === 0 && !upload && !error

  return (
    <Panel className="omni-admin-card omni-admin-pages__card omni-admin-partners">
      <header className="omni-admin-pages__header">
        <h2 className="omni-admin-pages__title">{t('admin.partners.card')}</h2>
        {logos.length > 0 && <span className="omni-admin-flow__chip">{t('admin.partners.count', { count: logos.length })}</span>}
      </header>
      {empty ? (
        <CardEmpty large icon="handshake" title={t('admin.partners.empty.title')} text={t('admin.partners.empty.text')}>
          <Button icon="upload" onClick={onPick}>
            {t('admin.partners.upload')}
          </Button>
        </CardEmpty>
      ) : (
        <>
          <ul className="omni-admin-partners__grid" aria-label={t('admin.partners.card')}>
            <li>
              <UploadTile upload={upload} error={error} onPick={onPick} onDrop={onDrop} />
            </li>
            {logos.map((logo) => (
              <LogoCard key={logo.id} logo={logo} onDelete={onDelete} />
            ))}
          </ul>
          <p className="omni-admin-partners__note">{t('admin.partners.note')}</p>
        </>
      )}
    </Panel>
  )
}

export function DeleteLogoDialog({ logo, onDeleted, onClose }) {
  const { t } = useTranslation()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  const remove = async () => {
    setBusy(true)
    setError(null)
    try {
      await deleteBrandLogo({ id: logo.id })
      onDeleted(logo)
    } catch (problem) {
      const { key, message } = requestErrorKey(problem)
      setError(key ? t(`auth.errors.${key}`) : message)
      setBusy(false)
    }
  }

  return (
    <Modal
      size="sm"
      variant="plain"
      icon="trash"
      title={t('admin.partners.delete.title')}
      subtitle={t('admin.partners.delete.text')}
      onClose={onClose}
      className="omni-admin-dialog omni-admin-dialog--danger omni-admin-plan-dialog"
      initialFocus=".omni-modal__footer button"
      footer={
        <>
          <Button onClick={onClose}>{t('common.cancel')}</Button>
          <Button variant="destructive" loading={busy} onClick={remove}>
            {t('admin.partners.delete.confirm')}
          </Button>
        </>
      }
    >
      {error && <FieldError>{error}</FieldError>}
    </Modal>
  )
}
