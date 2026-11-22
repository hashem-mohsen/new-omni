// =============================================================
// Left column: "Conversations" header (+ new, filters), search, platform/account filters,
// status chips, "7 showing · Newest ⌄" and the conversation rows.
// Filtering itself happens in InboxPage – this only edits `filters`.
// =============================================================
import { useTranslation } from 'react-i18next'
import Icon from '@/shared/components/Icon/Icon'
import { useFormat } from '@/shared/hooks/useFormat'
import { usePersistentState } from '@/shared/hooks/usePersistentState'
import Select from '@/shared/components/Select/Select'
import PlatformMark from '@/shared/components/PlatformMark/PlatformMark'
import ConversationItem from './ConversationItem'
import { PLATFORMS } from '../inbox.mock'

const STATUS_FILTERS = ['all', 'unread', 'open', 'pending', 'resolved']

function ConversationList({ conversations, totals, filters, onFiltersChange, selectedId, onSelect, onNewConversation }) {
  const { t } = useTranslation()
  const format = useFormat()
  const [filtersOpen, setFiltersOpen] = usePersistentState('omni-inbox-filters-open', true)

  const platformOptions = [
    { value: 'all', label: t('inbox.allPlatforms') },
    ...PLATFORMS.map((platform) => ({ value: platform.id, label: t(`inbox.platforms.${platform.id}`), prefix: <PlatformMark platform={platform.id} size={15} /> })),
  ]

  // Accounts of the chosen platform (or every account when "All Platforms")
  const accountOptions = [
    { value: 'all', label: t('inbox.allAccounts') },
    ...PLATFORMS.filter((platform) => filters.platform === 'all' || platform.id === filters.platform).flatMap((platform) =>
      platform.accounts.map((account) => ({ value: account.id, label: account.name, prefix: <PlatformMark platform={platform.id} size={15} /> })),
    ),
  ]

  // Changing platform resets an account that no longer belongs to it
  const changePlatform = (platform) =>
    onFiltersChange({
      platform,
      account: platform === 'all' || filters.account.startsWith(`${platform}:`) ? filters.account : 'all',
    })

  return (
    <section className="omni-inbox__list" aria-label={t('inbox.list')}>
      <header className="omni-inbox-list__header">
        <div className="omni-inbox-list__heading">
          <h2 className="omni-inbox-list__title">{t('inbox.listTitle')}</h2>
          <p className="omni-inbox-list__count">{t('inbox.totalCount', { total: format.number(totals.all) })}</p>
        </div>
        <button
          type="button"
          className="omni-inbox-btn omni-inbox-btn--icon omni-inbox-btn--accent"
          aria-label={t('inbox.newConversation')}
          title={t('inbox.newConversation')}
          onClick={onNewConversation}
        >
          <Icon name="plus" size={16} />
        </button>
        <button
          type="button"
          className="omni-inbox-btn omni-inbox-btn--icon"
          aria-label={t('inbox.toggleFilters')}
          title={t('inbox.toggleFilters')}
          aria-pressed={filtersOpen}
          onClick={() => setFiltersOpen((open) => !open)}
        >
          <Icon name="filter" size={16} />
        </button>
      </header>

      <div className="omni-inbox-list__tools">
        <label className="omni-inbox-search">
          <Icon name="search" size={15} />
          <input
            type="search"
            value={filters.query}
            placeholder={t('inbox.search')}
            aria-label={t('inbox.search')}
            onChange={(event) => onFiltersChange({ query: event.target.value })}
          />
          <kbd aria-hidden="true">⌘ K</kbd>
        </label>

        {filtersOpen && (
          <div className="omni-inbox-list__filters">
            <div className="omni-inbox-field">
              <span className="omni-inbox-field__label" aria-hidden="true">{t('inbox.platform')}</span>
              <Select size="sm" label={t('inbox.platform')} value={filters.platform} options={platformOptions} onChange={changePlatform} />
            </div>
            <div className="omni-inbox-field">
              <span className="omni-inbox-field__label" aria-hidden="true">{t('inbox.account')}</span>
              <Select
                size="sm"
                label={t('inbox.account')}
                value={filters.account}
                options={accountOptions}
                onChange={(account) => onFiltersChange({ account })}
                align="end"
              />
            </div>
          </div>
        )}
      </div>

      <div className="omni-inbox-chips" role="group" aria-label={t('inbox.statusFilter')}>
        {STATUS_FILTERS.map((status) => (
          <button
            key={status}
            type="button"
            className="omni-inbox-chip"
            aria-pressed={filters.status === status}
            onClick={() => onFiltersChange({ status })}
          >
            {t(`inbox.filters.${status}`)}
            {/* Figma shows chip counts without separators ("1248") */}
            <span className="omni-inbox-chip__count">{totals[status]}</span>
          </button>
        ))}
      </div>

      <div className="omni-inbox-list__bar">
        <span>{t('inbox.showing', { count: conversations.length })}</span>
        <Select
          variant="link"
          align="end"
          label={t('inbox.sort.label')}
          value={filters.sort}
          options={[
            { value: 'newest', label: t('inbox.sort.newest') },
            { value: 'oldest', label: t('inbox.sort.oldest') },
          ]}
          onChange={(sort) => onFiltersChange({ sort })}
        />
      </div>

      {conversations.length > 0 ? (
        <ul className="omni-inbox-list__items">
          {conversations.map((conversation) => (
            <ConversationItem
              key={conversation.id}
              conversation={conversation}
              selected={conversation.id === selectedId}
              onSelect={() => onSelect(conversation.id)}
            />
          ))}
        </ul>
      ) : (
        <p className="omni-inbox-list__empty">{t('inbox.empty')}</p>
      )}
    </section>
  )
}

export default ConversationList
