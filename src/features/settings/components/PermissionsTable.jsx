// =============================================================
// <PermissionsTable /> – Figma "Permissions table" (radius 12, border)
//   Module (+ description) · No access · View · Manage
//   Radio 18px: off = 1.5px #C9CEE0 · on = 5px navy ring (S-18)
//   Each row is a native radio group (arrow keys move inside the row).
// =============================================================
import { useId } from 'react'
import { useTranslation } from 'react-i18next'
import { ACCESS_LEVELS, MODULES } from '../settings.mock'

function PermissionsTable({ value, readOnly, onChange }) {
  const { t } = useTranslation()
  const name = useId()

  return (
    <div className="omni-settings-perms" role="table" aria-label={t('settings.roles.permissions')}>
      <div className="omni-settings-perms__row omni-settings-perms__head" role="row">
        <span role="columnheader">{t('settings.roles.module')}</span>
        {ACCESS_LEVELS.map((level) => (
          <span key={level} role="columnheader">
            {t(`settings.roles.levels.${level}`)}
          </span>
        ))}
      </div>
      {MODULES.map((module) => (
        <div key={module} className="omni-settings-perms__row" role="row">
          <span className="omni-settings__cell" role="rowheader">
            <span className="omni-settings__cell-title">{t(`settings.modules.${module}.title`)}</span>
            <span className="omni-settings__cell-text">{t(`settings.modules.${module}.text`)}</span>
          </span>
          {ACCESS_LEVELS.map((level) => (
            <span key={level} role="cell" className="omni-settings-perms__cell">
              <input
                type="radio"
                className="omni-settings-radio"
                name={`${name}-${module}`}
                checked={value[module] === level}
                disabled={readOnly}
                aria-label={`${t(`settings.modules.${module}.title`)}: ${t(`settings.roles.levels.${level}`)}`}
                onChange={() => onChange({ ...value, [module]: level })}
              />
            </span>
          ))}
        </div>
      ))}
    </div>
  )
}

export default PermissionsTable
