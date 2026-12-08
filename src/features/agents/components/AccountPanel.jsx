// =============================================================
// Right column – "02 Assign channels & accounts" (Figma)
//   [+ Create Channel] · platform tabs ("WhatsApp · 8 connected")
//   search · All / Assigned / Unassigned
//   2-column grid of account cards: ☐ Dubai · 070 4531 9507 [Unassigned] ⋯
//   pagination (12 per page)
// A paused account is greyed out with [↻ Resume] next to its ⋯ (Figma).
// Locked (dashed box + lock) until at least one agent is selected.
// A card is checked when every selected agent has the account,
// "–" (indeterminate) when only some of them do.
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import SectionHeading from '@/shared/components/SectionHeading/SectionHeading'
import Tabs from '@/shared/components/Tabs/Tabs'
import SearchInput from '@/shared/components/SearchInput/SearchInput'
import Select from '@/shared/components/Select/Select'
import ChoiceCard from '@/shared/components/ChoiceCard/ChoiceCard'
import Pill from '@/shared/components/Pill/Pill'
import Menu from '@/shared/components/Menu/Menu'
import Button from '@/shared/components/Button/Button'
import EmptyState from '@/shared/components/EmptyState/EmptyState'
import IconTile from '@/shared/components/IconTile/IconTile'
import Pagination from '@/shared/components/Pagination/Pagination'
import PlatformMark from '@/shared/components/PlatformMark/PlatformMark'
import { useSession } from '@/shared/session/sessionStore'
import { ACCOUNTS_PER_PAGE, PLATFORMS } from '../agents.mock'

const FILTERS = ['all', 'assigned', 'unassigned']

function AccountStatus({ account, assigned }) {
  const { t } = useTranslation()
  if (account.paused) return <Pill size="sm" icon="pause">{t('agents.accounts.status.paused')}</Pill>
  return (
    <Pill size="sm" tone={assigned ? 'amber' : 'neutral'}>
      {t(assigned ? 'agents.accounts.status.assigned' : 'agents.accounts.status.unassigned')}
    </Pill>
  )
}

function AccountPanel({
  accounts,
  draft,
  assigned,
  selectedIds,
  filter,
  onFilterChange,
  onToggle,
  onViewCustomers,
  onPause,
  onDelete,
  onCreateChannel,
  onChooseAgents,
}) {
  const { t } = useTranslation()
  // Channels outside the plan are hidden (decision GAP-S06); all of them until the plan is known
  const { plan } = useSession()
  const platforms = plan ? PLATFORMS.filter((id) => plan.channels.includes(id)) : PLATFORMS
  const [platform, setPlatform] = useState(PLATFORMS[0])
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const locked = selectedIds.length === 0
  const platformName = t(`agents.platforms.${platform}`)

  // Reset to page 1 whenever what's listed changes
  const changePlatform = (value) => {
    setPlatform(value)
    setPage(1)
  }
  const changeQuery = (value) => {
    setQuery(value)
    setPage(1)
  }
  const changeFilter = (value) => {
    onFilterChange(value)
    setPage(1)
  }

  const text = query.trim().toLowerCase()
  const visible = accounts.filter(
    (account) =>
      account.platform === platform &&
      (filter === 'all' || (filter === 'assigned') === assigned.has(account.id)) &&
      (!text || `${account.name} ${account.address}`.toLowerCase().includes(text)),
  )
  const pageCount = Math.max(1, Math.ceil(visible.length / ACCOUNTS_PER_PAGE))
  const current = Math.min(page, pageCount)
  const rows = visible.slice((current - 1) * ACCOUNTS_PER_PAGE, current * ACCOUNTS_PER_PAGE)

  // How many of the selected agents have this account
  const holders = (accountId) => selectedIds.filter((id) => draft[id]?.includes(accountId)).length

  return (
    <section className={`omni-agents__column ${locked ? 'is-locked' : ''}`} aria-label={t('agents.assign.title')}>
      <SectionHeading
        number={2}
        title={t('agents.assign.title')}
        subtitle={t('agents.assign.subtitle')}
        action={
          <Button icon="plus" onClick={onCreateChannel}>
            {t('agents.assign.createChannel')}
          </Button>
        }
      />

      {/* Disabled (but visible) while locked – Figma A1 */}
      <fieldset className="omni-agents__controls" disabled={locked}>
        <Tabs
          label={t('agents.assign.platforms')}
          value={platform}
          onChange={changePlatform}
          panelId="agent-accounts"
          items={platforms.map((id) => ({
            value: id,
            label: t(`agents.platforms.${id}`),
            description: t('agents.assign.connected', { count: accounts.filter((account) => account.platform === id).length }),
            icon: <PlatformMark platform={id} size={22} />,
          }))}
        />

        <div className="omni-agents__filters">
          <SearchInput size="sm" value={query} onChange={changeQuery} placeholder={t('agents.assign.search')} />
          <Select
            size="sm"
            label={t('agents.assign.show')}
            value={filter}
            onChange={changeFilter}
            align="end"
            options={FILTERS.map((value) => ({ value, label: t(`agents.assign.filters.${value}`) }))}
          />
        </div>
      </fieldset>

      <div id="agent-accounts" role="tabpanel" aria-label={platformName} className="omni-agents__accounts">
        {locked ? (
          <EmptyState
            className="omni-agents__locked"
            illustration={<IconTile icon="lock" size={36} iconSize={16} />}
            title={t('agents.assign.lockedTitle')}
            description={t('agents.assign.lockedText')}
          >
            <Button variant="link" size="sm" icon="arrow-left" onClick={onChooseAgents}>
              {t('agents.assign.chooseAgents')}
            </Button>
          </EmptyState>
        ) : rows.length === 0 ? (
          <EmptyState
            className="omni-agents__locked"
            illustration={<PlatformMark platform={platform} size={36} />}
            title={
              accounts.some((account) => account.platform === platform)
                ? t('agents.assign.noMatches')
                : t('agents.assign.noAccounts', { platform: platformName })
            }
          />
        ) : (
          <>
            <ul className="omni-agents__grid">
              {rows.map((account) => {
                const count = holders(account.id)
                return (
                  <li key={account.id}>
                    <ChoiceCard
                      className="omni-account-card"
                      checked={count === selectedIds.length}
                      indeterminate={count > 0}
                      disabled={account.paused}
                      onChange={(on) => onToggle(account.id, on)}
                      title={account.name}
                      description={<span dir="ltr">{account.address}</span>}
                      trailing={
                        <>
                          <AccountStatus account={account} assigned={assigned.has(account.id)} />
                          {account.paused && (
                            <Button size="sm" icon="refresh" onClick={() => onPause(account)}>
                              {t('agents.accounts.resume')}
                            </Button>
                          )}
                          <Menu
                            label={t('agents.accounts.menu.label', { name: account.name })}
                            items={[
                              { id: 'customers', icon: 'external-link', label: t('agents.accounts.menu.customers'), onSelect: () => onViewCustomers(account) },
                              {
                                id: 'pause',
                                icon: account.paused ? 'play' : 'pause',
                                label: t(account.paused ? 'agents.accounts.menu.resume' : 'agents.accounts.menu.pause'),
                                onSelect: () => onPause(account),
                              },
                              { id: 'delete', icon: 'trash', danger: true, label: t('agents.accounts.menu.delete'), onSelect: () => onDelete(account) },
                            ]}
                          />
                        </>
                      }
                    />
                  </li>
                )
              })}
            </ul>
            <Pagination page={current} pageCount={pageCount} onChange={setPage} label={t('agents.assign.pages')} />
          </>
        )}
      </div>
    </section>
  )
}

export default AccountPanel
