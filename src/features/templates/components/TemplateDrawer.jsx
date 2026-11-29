// =============================================================
// <TemplateDrawer /> – Figma "Template preview (approved)" / "Rejected template"
//   status pill · ✕ / name / "Utility · English · Customer Support"
//   actions:  approved → Use in campaign · Duplicate
//             rejected → Edit & resubmit · Duplicate
//             pending / draft → Edit · Duplicate            (decision M-06)
//   rejected: "Rejected by Meta · Oct 22" box with the reason
//   WhatsApp preview, then Category · Language · WhatsApp account ·
//   Used in + Last updated (approved) | Submitted "… · by Sara Hassan"
// =============================================================
import { useId } from 'react'
import { useTranslation } from 'react-i18next'
import Drawer from '@/shared/components/Drawer/Drawer'
import Button from '@/shared/components/Button/Button'
import Pill from '@/shared/components/Pill/Pill'
import { useFormat } from '@/shared/hooks/useFormat'
import TemplatePhone from './TemplatePhone'
import { STATUS_TONES, findById } from '../templates.utils'

function TemplateDrawer({ template, accounts, onClose, onUse, onEdit, onDuplicate }) {
  const { t } = useTranslation()
  const { date, locale } = useFormat()
  const titleId = useId()
  const { status } = template
  const account = findById(accounts, template.accountId)?.name ?? '—'
  const shortDay = (iso) => new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric' }).format(new Date(iso))

  const details = [
    { id: 'category', value: t(`templates.categories.${template.category}`) },
    { id: 'language', value: t(`templates.languages.${template.language}`) },
    { id: 'account', value: account },
    ...(status === 'approved'
      ? [
          { id: 'usedIn', value: t('templates.drawer.usedInValue', { campaigns: t('templates.drawer.campaigns', { count: template.usedIn.campaigns }), flows: t('templates.drawer.flows', { count: template.usedIn.flows }) }) },
          { id: 'updated', value: date(template.updatedAt) },
        ]
      : status === 'draft'
        ? [{ id: 'updated', value: date(template.updatedAt) }]
        : [{ id: 'submitted', value: t('templates.drawer.submittedValue', { date: date(template.submittedAt), name: template.submittedBy }) }]),
  ]

  return (
    <Drawer labelledBy={titleId} width={520} onClose={onClose} className="omni-asset-drawer">
      <header className="omni-asset-drawer__header">
        <Pill tone={STATUS_TONES[status]} size="sm" dot>
          {t(`templates.status.${status}`)}
        </Pill>
        <Button variant="ghost" size="sm" icon="x" iconOnly label={t('common.close')} onClick={onClose} />
      </header>

      <div className="omni-asset-drawer__title">
        <h2 id={titleId} dir="ltr">
          {template.name}
        </h2>
        <p>{[t(`templates.categories.${template.category}`), t(`templates.languages.${template.language}`), account].join(' · ')}</p>
      </div>

      <div className="omni-asset-drawer__actions">
        {status === 'approved' ? (
          <Button variant="primary" onClick={onUse}>
            {t('templates.actions.use')}
          </Button>
        ) : (
          <Button variant="primary" onClick={onEdit}>
            {t(status === 'rejected' ? 'templates.actions.resubmit' : 'templates.actions.edit')}
          </Button>
        )}
        <Button onClick={onDuplicate}>{t('templates.actions.duplicate')}</Button>
      </div>

      <div className="omni-asset-drawer__body">
        {status === 'rejected' && template.rejection && (
          <div className="omni-template-rejection" role="note">
            <p className="omni-template-rejection__title">{t('templates.drawer.rejectedOn', { date: shortDay(template.rejection.at) })}</p>
            <p className="omni-template-rejection__text">{template.rejection.reason}</p>
          </div>
        )}

        <TemplatePhone template={template} className="omni-asset-drawer__phone" />

        <dl className="omni-asset-details">
          {details.map((item) => (
            <div key={item.id}>
              <dt>{t(`templates.drawer.${item.id}`)}</dt>
              <dd>
                <bdi>{item.value}</bdi>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </Drawer>
  )
}

export default TemplateDrawer
