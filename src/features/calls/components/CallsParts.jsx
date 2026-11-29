// =============================================================
// Calls – small parts shared by the three pages
//   <CallsLoading />    loading / error card while the store loads (as on Tasks)
//   <CallsEmpty />      "No calls yet" / "No call flows yet" (phone icon in a circle)
//   <CallsNoResults />  "No calls match “…”" inside the table
// The compact empty look reuses the Contacts empty-state classes.
// =============================================================
import { useTranslation } from 'react-i18next'
import EmptyState from '@/shared/components/EmptyState/EmptyState'
import Button from '@/shared/components/Button/Button'
import Icon from '@/shared/components/Icon/Icon'
import { useCallsStore } from '../callsStore'

export function CallsLoading() {
  const { t } = useTranslation()
  const { error, reload } = useCallsStore()
  return (
    <section className="omni-calls__card" aria-busy={!error}>
      <EmptyState icon={error ? 'alert-triangle' : 'calls'} title={t(error ? 'calls.loadError' : 'calls.loading')}>
        {error && (
          <Button variant="primary" onClick={reload}>
            {t('calls.retry')}
          </Button>
        )}
      </EmptyState>
    </section>
  )
}

export function CallsEmpty({ title, description, action, onAction }) {
  return (
    <EmptyState
      className="omni-contacts-empty"
      illustration={
        <span className="omni-contacts-empty__icon" aria-hidden="true">
          <Icon name="calls" size={20} />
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

export function CallsNoResults({ title, description, onClear }) {
  const { t } = useTranslation()
  return (
    <EmptyState
      className="omni-contacts-empty omni-contacts-empty--search"
      illustration={<Icon name="search" size={22} className="omni-contacts-empty__search" />}
      title={title}
      description={description}
    >
      <div className="omni-contacts-empty__actions">
        <Button onClick={onClear}>{t('calls.clearSearch')}</Button>
      </div>
    </EmptyState>
  )
}
