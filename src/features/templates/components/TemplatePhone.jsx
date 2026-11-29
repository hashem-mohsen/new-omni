// =============================================================
// <TemplatePhone /> – Figma "WhatsApp preview"
//   290 wide, radius 28, padding 8, gradient frame (#0B1538 → #1F3B9E)
//   screen radius 22: white business header (N · Nile Retail · Business account)
//   on the chat background (#EFEAE2): bubble 240 wide (radius 10, padding
//   10 12 8, gap 6) – header · body · footer · 10:42, then the button
//   (240 × 35, radius 10, "↗ Track order").
// Variables show their sample values; the bubble follows the direction of
// its text (Arabic → right to left – S-10).
// =============================================================
import { useTranslation } from 'react-i18next'
import Icon from '@/shared/components/Icon/Icon'
import { BUSINESS } from '../templates.mock'
import { BUTTON_ICONS, fillSamples } from '../templates.utils'

function TemplatePhone({ template, className = '' }) {
  const { t } = useTranslation()
  const { header, button } = template
  const body = fillSamples(template.body, template.samples)

  return (
    <div className={`omni-wa-phone ${className}`} role="img" aria-label={t('templates.preview.label')}>
      <div className="omni-wa-phone__screen">
        <div className="omni-wa-phone__business">
          <span className="omni-wa-phone__logo" aria-hidden="true">
            {BUSINESS.initial}
          </span>
          <span className="omni-wa-phone__identity">
            <bdi className="omni-wa-phone__name">{BUSINESS.name}</bdi>
            <span className="omni-wa-phone__type">{t('templates.preview.business')}</span>
          </span>
        </div>

        <div className="omni-wa-phone__chat" dir="auto">
          <div className="omni-wa-bubble">
            {header.type === 'text' && header.text.trim() && <p className="omni-wa-bubble__header">{fillSamples(header.text, template.samples)}</p>}
            {(header.type === 'image' || header.type === 'document') && (
              <div className="omni-wa-bubble__media">
                <Icon name={header.type === 'image' ? 'image' : 'file-text'} size={20} />
                {header.file && <bdi className="omni-wa-bubble__file">{header.file}</bdi>}
              </div>
            )}
            <p className="omni-wa-bubble__body">{body || t('templates.preview.emptyBody')}</p>
            {template.footer.trim() && <p className="omni-wa-bubble__footer">{template.footer}</p>}
            <span className="omni-wa-bubble__time" dir="ltr">
              10:42
            </span>
          </div>

          {button !== 'none' && (
            <span className="omni-wa-bubble__button">
              <Icon name={BUTTON_ICONS[button]} size={13} flipRtl={button === 'quickReply'} />
              {t(`templates.buttons.${button}.label`)}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}

export default TemplatePhone
