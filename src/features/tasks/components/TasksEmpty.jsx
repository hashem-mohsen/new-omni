// =============================================================
// Empty states (Figma "Tasks — Empty state"; no-results follows Contacts – T-13)
//   <TasksEmpty />       "No tasks yet" + Create task
//   <TasksNoResults />   "No tasks match “…”" + Clear search – inside the table
// Same compact look as the Contacts empty states (their classes are reused).
// =============================================================
import { useTranslation } from 'react-i18next'
import EmptyState from '@/shared/components/EmptyState/EmptyState'
import Button from '@/shared/components/Button/Button'
import Icon from '@/shared/components/Icon/Icon'

export function TasksEmpty({ onCreate }) {
  const { t } = useTranslation()
  return (
    <EmptyState
      className="omni-contacts-empty"
      illustration={
        <span className="omni-contacts-empty__icon" aria-hidden="true">
          <Icon name="tasks" size={20} />
        </span>
      }
      title={t('tasks.empty.title')}
      description={t('tasks.empty.description')}
    >
      <div className="omni-contacts-empty__actions">
        <Button variant="primary" onClick={onCreate}>
          {t('tasks.create.submit')}
        </Button>
      </div>
    </EmptyState>
  )
}

export function TasksNoResults({ query, onClear, onCreate }) {
  const { t } = useTranslation()
  return (
    <EmptyState
      className="omni-contacts-empty omni-contacts-empty--search"
      illustration={<Icon name="search" size={22} className="omni-contacts-empty__search" />}
      title={t('tasks.noResults.title', { query: query.trim() })}
      description={t('tasks.noResults.description')}
    >
      <div className="omni-contacts-empty__actions">
        <Button onClick={onClear}>{t('tasks.noResults.clear')}</Button>
        <Button variant="primary" onClick={onCreate}>
          {t('tasks.create.submit')}
        </Button>
      </div>
    </EmptyState>
  )
}
