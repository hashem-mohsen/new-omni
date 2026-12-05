// =============================================================
// <UnsavedBar /> – Figma "Settings — General · Unsaved changes"
//   floating bar at the bottom centre (#0A1131, radius 12, padding 12 16 12 20, gap 16):
//   "You have unsaved changes" · Discard (outlined, light) · Save changes (gold)
// (The shared <ActionBar /> is a full-width footer – a different design, S-03.)
// =============================================================
import { useTranslation } from 'react-i18next'

function UnsavedBar({ saving, onDiscard, onSave }) {
  const { t } = useTranslation()

  return (
    <div className="omni-settings-unsaved" role="region" aria-label={t('settings.unsaved.label')}>
      <span aria-live="polite">{t('settings.unsaved.text')}</span>
      <button type="button" className="omni-settings-unsaved__discard" disabled={saving} onClick={onDiscard}>
        {t('settings.unsaved.discard')}
      </button>
      <button type="button" className="omni-settings-unsaved__save" disabled={saving} aria-busy={saving} onClick={onSave}>
        {t('settings.saveChanges')}
      </button>
    </div>
  )
}

export default UnsavedBar
