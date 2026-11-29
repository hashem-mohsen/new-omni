// =============================================================
// <FormDrawer /> – "Preview" from the row menu (no Figma screen – W-10)
// Same layout as the template preview drawer:
//   Meta sync pill · ✕ / name / "4 fields · Customer Support"
//   Edit form · View submissions (synced) | Sync with Meta (not synced)
//   phone preview · Fields · Submissions · Last updated
// =============================================================
import { useId } from 'react'
import { useTranslation } from 'react-i18next'
import Drawer from '@/shared/components/Drawer/Drawer'
import Button from '@/shared/components/Button/Button'
import Pill from '@/shared/components/Pill/Pill'
import { useFormat } from '@/shared/hooks/useFormat'
import FormPhone from './FormPhone'
import { STATUS_TONES, findById } from '../forms.utils'

function FormDrawer({ form, accounts, submissions, syncing, onClose, onEdit, onSync, onSubmissions }) {
  const { t } = useTranslation()
  const { date, number } = useFormat()
  const titleId = useId()
  const synced = form.status === 'synced'
  const account = findById(accounts, form.accountId)?.name ?? '—'

  const details = [
    { id: 'fields', value: t('forms.fieldCount', { count: form.fields.length }) },
    { id: 'submissions', value: synced ? number(submissions) : '—' },
    { id: 'account', value: account },
    { id: 'updated', value: date(form.updatedAt) },
  ]

  return (
    <Drawer labelledBy={titleId} width={520} onClose={onClose} className="omni-asset-drawer">
      <header className="omni-asset-drawer__header">
        <Pill tone={STATUS_TONES[form.status]} size="sm" dot>
          {t(`forms.status.${form.status}`)}
        </Pill>
        <Button variant="ghost" size="sm" icon="x" iconOnly label={t('common.close')} onClick={onClose} />
      </header>

      <div className="omni-asset-drawer__title">
        <h2 id={titleId}>
          <bdi>{form.name}</bdi>
        </h2>
        <p>{`${t('forms.fieldCount', { count: form.fields.length })} · ${account}`}</p>
      </div>

      <div className="omni-asset-drawer__actions">
        <Button variant="primary" onClick={onEdit}>
          {t('forms.actions.edit')}
        </Button>
        {synced ? (
          <Button onClick={onSubmissions}>{t('forms.actions.submissions')}</Button>
        ) : (
          <Button loading={syncing} onClick={onSync}>
            {t('forms.actions.sync')}
          </Button>
        )}
      </div>

      <div className="omni-asset-drawer__body">
        <FormPhone form={form} className="omni-asset-drawer__phone" />
        <dl className="omni-asset-details">
          {details.map((item) => (
            <div key={item.id}>
              <dt>{t(`forms.drawer.${item.id}`)}</dt>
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

export default FormDrawer
