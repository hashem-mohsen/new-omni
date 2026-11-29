// =============================================================
// Empty states (Figma)
//   <ContactsEmpty />        "No contacts yet" – the workspace has no contacts
//   <ContactsNoResults />    "No contacts match “Hassan Ali”" – inside the table
// Small icon instead of the default <EmptyState /> art; compact text.
// "Connect a channel" has no action yet (decision GAP-21).
// =============================================================
import { useTranslation } from 'react-i18next'
import EmptyState from '@/shared/components/EmptyState/EmptyState'
import Button from '@/shared/components/Button/Button'
import Icon from '@/shared/components/Icon/Icon'

export function ContactsEmpty({ onAdd }) {
  const { t } = useTranslation()
  return (
    <EmptyState
      className="omni-contacts-empty"
      illustration={
        <span className="omni-contacts-empty__icon" aria-hidden="true">
          <Icon name="users" size={20} />
        </span>
      }
      title={t('contacts.empty.title')}
      description={t('contacts.empty.description')}
    >
      <div className="omni-contacts-empty__actions">
        <Button variant="primary" onClick={onAdd}>
          {t('contacts.add.submit')}
        </Button>
        <Button>{t('contacts.empty.connect')}</Button>
      </div>
    </EmptyState>
  )
}

export function ContactsNoResults({ query, onClear, onAdd }) {
  const { t } = useTranslation()
  return (
    <EmptyState
      className="omni-contacts-empty omni-contacts-empty--search"
      illustration={<Icon name="search" size={22} className="omni-contacts-empty__search" />}
      title={t('contacts.noResults.title', { query: query.trim() })}
      description={t('contacts.noResults.description')}
    >
      <div className="omni-contacts-empty__actions">
        <Button onClick={onClear}>{t('contacts.noResults.clear')}</Button>
        <Button variant="primary" onClick={onAdd}>
          {t('contacts.add.submit')}
        </Button>
      </div>
    </EmptyState>
  )
}
