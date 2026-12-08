// =============================================================
// Left column: "Conversations" header (+ new, filters), search, platform/account filters,
// status chips, "30 showing of 31 · Newest ⌄" and the conversation rows.
// Filtering / sorting happen on the server (InboxPage) – this only edits `filters`.
// Platform only narrows the account choices (the API filters by account).
// Scrolling near the end of the rows calls `onLoadMore` (next page).
// =============================================================
import { useTranslation } from 'react-i18next'
import Icon from '@/shared/components/Icon/Icon'
import { useFormat } from '@/shared/hooks/useFormat'
import { usePersistentState } from '@/shared/hooks/usePersistentState'
import Select from '@/shared/components/Select/Select'
import Button from '@/shared/components/Button/Button'
import PlatformMark from '@/shared/components/PlatformMark/PlatformMark'
import ConversationItem from './ConversationItem'
import { PLATFORMS } from '@/features/channels/channels.utils'

// `view` values of /omni_inbox/chats (mine = "Unassigned" – GAP-IN02 / IN03)
const STATUS_FILTERS = ['all', 'unread', 'needs_reply', 'open', 'pending', 'resolved', 'mine']
const SORTS = ['newest', 'oldest', 'unread', 'priority']
// Load the next page when the list is scrolled this close to its end
const LOAD_MORE_PX = 120

function ConversationList({ conversations, accounts, total, totals, loadState, filters, onFiltersChange, selectedId, onSelect, onLoadMore, onRetry, onNewConversation }) {
  const { t } = useTranslation()
  const format = useFormat()
  const [filtersOpen, setFiltersOpen] = usePersistentState('omni-inbox-filters-open', true)

  // Platforms that have at least one connected account
  const platforms = PLATFORMS.filter((id) => accounts.some((account) => account.platform === id))
  const platformOptions = [
    { value: 'all', label: t('inbox.allPlatforms') },
    ...platforms.map((id) => ({ value: id, label: t(`inbox.platforms.${id}`), prefix: <PlatformMark platform={id} size={15} /> })),
  ]

  // Accounts of the chosen platform (or every account when "All Platforms")
  const accountOptions = [
    { value: 'all', label: t('inbox.allAccounts') },
    ...accounts
      .filter((account) => filters.platform === 'all' || account.platform === filters.platform)
      .map((account) => ({ value: account.key, label: account.name, prefix: <PlatformMark platform={account.platform} size={15} /> })),
  ]

  // Changing platform resets an account that no longer belongs to it
  const changePlatform = (platform) => {
    const current = accounts.find((account) => account.key === filters.account)
    onFiltersChange({ platform, account: platform === 'all' || current?.platform === platform ? filters.account : 'all' })
  }

  const handleScroll = (event) => {
    const list = event.currentTarget
    if (list.scrollHeight - list.scrollTop - list.clientHeight < LOAD_MORE_PX) onLoadMore()
  }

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
            <span className="omni-inbox-chip__count">{totals[status] ?? 0}</span>
          </button>
        ))}
      </div>

      <div className="omni-inbox-list__bar">
        <span>{t('inbox.showingOf', { count: conversations.length, total: format.number(total) })}</span>
        <Select
          variant="link"
          align="end"
          label={t('inbox.sort.label')}
          value={filters.sort}
          options={SORTS.map((value) => ({ value, label: t(`inbox.sort.${value}`) }))}
          onChange={(sort) => onFiltersChange({ sort })}
        />
      </div>

      {conversations.length > 0 ? (
        <ul className="omni-inbox-list__items" onScroll={handleScroll} aria-busy={loadState === 'loadingMore'}>
          {conversations.map((conversation) => (
            <ConversationItem
              key={conversation.id}
              conversation={conversation}
              selected={conversation.id === selectedId}
              onSelect={() => onSelect(conversation.id)}
            />
          ))}
          {loadState === 'loadingMore' && <li className="omni-inbox-list__empty">{t('inbox.loadingMore')}</li>}
        </ul>
      ) : (
        <p className="omni-inbox-list__empty" role={loadState === 'error' ? 'alert' : undefined}>
          {t(loadState === 'loading' ? 'inbox.loading' : loadState === 'error' ? 'inbox.loadError' : 'inbox.empty')}
          {loadState === 'error' && (
            <>
              {' '}
              <Button variant="link" size="sm" onClick={onRetry}>
                {t('inbox.retry')}
              </Button>
            </>
          )}
        </p>
      )}
    </section>
  )
}

export default ConversationList
