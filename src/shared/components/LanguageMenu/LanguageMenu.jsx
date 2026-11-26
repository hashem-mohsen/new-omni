// =============================================================
// <LanguageMenu /> – 🌐⌄ button that switches the app language
//   <LanguageMenu />            🌐⌄
//   <LanguageMenu compact />    🌐 only (icon toolbars)
//   iconSize={18}               globe size in px (default 17)
//   <LanguageMenu showLabel />  "English ⌄" text link, no box (auth footer)
//   placement="top"             menu opens above the button (page footers)
// Lists every language in app.config (LANGUAGES); the current one gets a ✓.
// Changing language also flips the layout direction (RTL for Arabic).
// =============================================================
import { useId } from 'react'
import { useTranslation } from 'react-i18next'
import Icon from '@/shared/components/Icon/Icon'
import { LANGUAGES } from '@/config/app.config'
import { useLanguage } from '@/shared/hooks/useLanguage'
import { handleListKeys, usePopover } from '@/shared/hooks/usePopover'
import './LanguageMenu.scss'

function LanguageMenu({ compact = false, showLabel = false, placement = 'bottom', iconSize = 17, className = '' }) {
  const { t } = useTranslation()
  const { language, setLanguage } = useLanguage()
  const { open, toggle, close, rootRef, triggerRef } = usePopover({ focusSelector: '[aria-checked="true"]' })
  const menuId = useId()
  const label = `${t('language.label')}: ${LANGUAGES[language].label}`

  const pick = (code) => {
    setLanguage(code)
    close()
  }

  return (
    <div className={`omni-lang ${showLabel ? 'omni-lang--text' : ''} omni-lang--${placement} ${className}`} ref={rootRef}>
      <button
        ref={triggerRef}
        type="button"
        className="omni-lang__button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-label={label}
        title={label}
        onClick={toggle}
      >
        {showLabel ? <span>{LANGUAGES[language].label}</span> : <Icon name="globe" size={iconSize} />}
        {!compact && <Icon name="chevron-down" size={14} className={`omni-lang__chevron ${open ? 'is-open' : ''}`} />}
      </button>

      {open && (
        <div
          id={menuId}
          className="omni-lang__menu"
          role="menu"
          aria-label={t('language.label')}
          onKeyDown={(event) => handleListKeys(event, '[role="menuitemradio"]')}
        >
          {Object.entries(LANGUAGES).map(([code, { label: name }]) => (
            <button
              key={code}
              type="button"
              role="menuitemradio"
              aria-checked={code === language}
              lang={code}
              className="omni-lang__option"
              onClick={() => pick(code)}
            >
              {name}
              {code === language && <Icon name="check" size={14} />}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export default LanguageMenu
