// =============================================================
// Small list parts shared by Message templates and WhatsApp forms
//   <ListLoading />    loading / error card while a store loads
//   <ListEmpty />      "No message templates yet" (megaphone in a circle + CTA)
//   <ListNoResults />  "No templates match “…”" inside the table (S-08)
// The compact empty look reuses the Contacts empty-state classes
// (same as CallsParts).
// =============================================================
import { useTranslation } from 'react-i18next'
import EmptyState from '@/shared/components/EmptyState/EmptyState'
import Button from '@/shared/components/Button/Button'
import Icon from '@/shared/components/Icon/Icon'

export function ListLoading({ error, onRetry, icon = 'megaphone', title, errorTitle }) {
  const { t } = useTranslation()
  return (
    <section className="omni-assets__card" aria-busy={!error}>
      <EmptyState icon={error ? 'alert-triangle' : icon} title={error ? errorTitle : title}>
        {error && (
          <Button variant="primary" onClick={onRetry}>
            {t('templates.retry')}
          </Button>
        )}
      </EmptyState>
    </section>
  )
}

export function ListEmpty({ title, description, action, onAction }) {
  return (
    <EmptyState
      className="omni-contacts-empty"
      illustration={
        <span className="omni-contacts-empty__icon" aria-hidden="true">
          <Icon name="megaphone" size={18} />
        </span>
      }
      title={title}
      description={description}
    >
      <div className="omni-contacts-empty__actions">
        <Button variant="primary" onClick={onAction}>
          {action}
        </Button>
      </div>
    </EmptyState>
  )
}

export function ListNoResults({ title, description, onClear }) {
  const { t } = useTranslation()
  return (
    <EmptyState
      className="omni-contacts-empty omni-contacts-empty--search"
      illustration={<Icon name="search" size={22} className="omni-contacts-empty__search" />}
      title={title}
      description={description}
    >
      <div className="omni-contacts-empty__actions">
        <Button onClick={onClear}>{t('templates.clearSearch')}</Button>
      </div>
    </EmptyState>
  )
}
