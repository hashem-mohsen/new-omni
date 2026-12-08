// =============================================================
// Left column – "01 Select agents" (Figma)
//   search · All Agents / Assigned / Unassigned / Custom
//   rows: ☐ name · email · phone | [9 accounts] ⋯ (Edit, View accounts, Remove)
//   Custom tab with nobody yet → "No Custom Agents Yet" + Add custom agent
// =============================================================
import { useTranslation } from 'react-i18next'
import SectionHeading from '@/shared/components/SectionHeading/SectionHeading'
import SearchInput from '@/shared/components/SearchInput/SearchInput'
import SegmentedTabs from '@/shared/components/SegmentedTabs/SegmentedTabs'
import ChoiceCard from '@/shared/components/ChoiceCard/ChoiceCard'
import EmptyState from '@/shared/components/EmptyState/EmptyState'
import Button from '@/shared/components/Button/Button'
import Pill from '@/shared/components/Pill/Pill'
import Menu from '@/shared/components/Menu/Menu'
import { AGENT_TABS } from '../agents.mock'

function AgentList({
  agents,
  counts,
  selectedIds,
  onToggle,
  tab,
  onTabChange,
  query,
  onQueryChange,
  searchRef,
  onEdit,
  onViewAccounts,
  onRemove,
  onInvite,
}) {
  const { t } = useTranslation()
  const customEmpty = tab === 'custom' && agents.length === 0 && !query.trim()

  return (
    <section className="omni-agents__column omni-agents__column--agents" aria-label={t('agents.select.title')}>
      <SectionHeading
        number={1}
        title={t('agents.select.title')}
        subtitle={t('agents.select.subtitle')}
        action={
          <Pill size="sm" tone={selectedIds.length ? 'blue' : 'neutral'}>
            {t('agents.select.selected', { count: selectedIds.length })}
          </Pill>
        }
      />

      <SearchInput
        size="sm"
        value={query}
        onChange={onQueryChange}
        placeholder={t('agents.select.search')}
        ref={searchRef}
      />

      <SegmentedTabs
        className="omni-agents__tabs"
        label={t('agents.select.filter')}
        value={tab}
        onChange={onTabChange}
        items={AGENT_TABS.map((value) => ({ value, label: t(`agents.select.tabs.${value}`) }))}
      />

      {customEmpty ? (
        <EmptyState
          className="omni-agents__empty"
          illustration={false}
          title={t('agents.custom.title')}
          description={t('agents.custom.text')}
        >
          <Button variant="primary" icon="plus" onClick={onInvite}>
            {t('agents.custom.add')}
          </Button>
        </EmptyState>
      ) : (
        <ul className="omni-agents__list">
          {agents.map((agent) => {
            const count = counts[agent.id] ?? 0
            return (
              <li key={agent.id}>
                <ChoiceCard
                  className="omni-agent-row"
                  checked={selectedIds.includes(agent.id)}
                  onChange={(on) => onToggle(agent.id, on)}
                  title={agent.name}
                  description={
                    <>
                      {agent.email}
                      <br />
                      <span dir="ltr">{agent.phone}</span>
                    </>
                  }
                  trailing={
                    <>
                      <span className="omni-agent-row__count">
                        <strong>{count}</strong>
                        <small>{t('agents.accountsWord', { count })}</small>
                      </span>
                      {/* floating: the list scrolls, so the menu must not be clipped by it */}
                      <Menu
                        floating
                        placement="auto"
                        label={t('agents.menu.label', { name: agent.name })}
                        icon="more"
                        items={[
                          { id: 'edit', icon: 'pencil', label: t('agents.menu.edit'), onSelect: () => onEdit(agent) },
                          { id: 'view', icon: 'eye', label: t('agents.menu.view'), onSelect: () => onViewAccounts(agent) },
                          { id: 'remove', icon: 'trash', danger: true, label: t('agents.menu.remove'), onSelect: () => onRemove(agent) },
                        ]}
                      />
                    </>
                  }
                />
              </li>
            )
          })}
          {agents.length === 0 && <li className="omni-agents__none">{t('agents.select.none')}</li>}
          {tab === 'custom' && agents.length > 0 && (
            <li>
              <Button className="omni-agents__add" icon="plus" onClick={onInvite}>
                {t('agents.custom.add')}
              </Button>
            </li>
          )}
        </ul>
      )}
    </section>
  )
}

export default AgentList
