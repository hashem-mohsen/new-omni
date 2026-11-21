// =============================================================
// Step 3 · Assign agents (Figma D3)
//   gold notice: "4 agents already handle these accounts" + Undo
//   Suggested (n) / All agents (n) · search
//   agent rows: checkbox · avatar · name + email · "Handles 5 of 9" / "No access"
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import SegmentedTabs from '@/shared/components/SegmentedTabs/SegmentedTabs'
import SearchInput from '@/shared/components/SearchInput/SearchInput'
import ChoiceCard from '@/shared/components/ChoiceCard/ChoiceCard'
import Avatar from '@/shared/components/Avatar/Avatar'
import Notice from '@/shared/components/Notice/Notice'
import Button from '@/shared/components/Button/Button'
import PlatformMark from '@/shared/components/PlatformMark/PlatformMark'
import { FieldError } from '@/shared/components/FormField/FormField'
import SectionHeading from '@/shared/components/SectionHeading/SectionHeading'
import { AGENTS } from '../../campaigns.mock'
import { groupByPlatform, suggestedAgents } from '../../campaigns.utils'

function AgentsStep({ campaign, onChange, showErrors, autoPicked, onUndo, tab, onTabChange }) {
  const { t } = useTranslation()
  const [query, setQuery] = useState('')

  const suggested = suggestedAgents(campaign.accountIds)
  const selected = new Set(campaign.agentIds)
  const text = query.trim().toLowerCase()
  const list = (tab === 'suggested' ? suggested : AGENTS).filter(
    (agent) => !text || `${agent.name} ${agent.email}`.toLowerCase().includes(text),
  )

  const toggle = (id, on) =>
    onChange({ agentIds: on ? [...campaign.agentIds, id] : campaign.agentIds.filter((item) => item !== id) })

  return (
    <section className="omni-wizard-step">
      <SectionHeading number={3} title={t('campaigns.wizard.agents.heading')} subtitle={t('campaigns.wizard.agents.subheading')} />

      {autoPicked.length > 0 && (
        <Notice
          tone="warning"
          icon="sparkles"
          title={t('campaigns.wizard.agents.autoTitle', { count: autoPicked.length })}
          action={
            <Button size="sm" onClick={onUndo}>
              {t('campaigns.wizard.agents.undo')}
            </Button>
          }
        >
          {t('campaigns.wizard.agents.autoText')}
        </Notice>
      )}

      <div className="omni-wizard-step__filters">
        <SegmentedTabs
          label={t('campaigns.wizard.agents.show')}
          value={tab}
          onChange={onTabChange}
          items={[
            { value: 'suggested', label: t('campaigns.wizard.agents.suggested'), count: suggested.length },
            { value: 'all', label: t('campaigns.wizard.agents.all'), count: AGENTS.length },
          ]}
        />
        <SearchInput value={query} onChange={setQuery} placeholder={t('campaigns.wizard.agents.search')} />
      </div>

      {/* tabIndex -1: "Choose an agent" in the side card moves focus here */}
      <div id="agents-list" className="omni-wizard-step__list" tabIndex={-1}>
        {list.map((agent) => {
          const handled = agent.accountIds.filter((id) => campaign.accountIds.includes(id))
          return (
            <ChoiceCard
              key={agent.id}
              checked={selected.has(agent.id)}
              onChange={(on) => toggle(agent.id, on)}
              leading={<Avatar name={agent.name} color={agent.color} size={30} />}
              title={agent.name}
              description={agent.email}
              trailing={
                handled.length ? (
                  <>
                    <span className="omni-wizard__marks">
                      {groupByPlatform(handled).map((group) => (
                        <PlatformMark key={group.platform} platform={group.platform} size={15} />
                      ))}
                    </span>
                    <span className="omni-wizard__handles">
                      {t('campaigns.wizard.agents.handles', { count: handled.length, total: campaign.accountIds.length })}
                    </span>
                  </>
                ) : (
                  <span className="omni-wizard__muted">{t('campaigns.wizard.agents.noAccess')}</span>
                )
              }
            />
          )
        })}
        {list.length === 0 && (
          <p className="omni-wizard__empty">
            {t(tab === 'suggested' && !text ? 'campaigns.wizard.agents.noSuggested' : 'campaigns.wizard.agents.none')}
          </p>
        )}
      </div>

      {showErrors && campaign.agentIds.length === 0 && <FieldError>{t('campaigns.wizard.errors.agentsRequired')}</FieldError>}
    </section>
  )
}

export default AgentsStep
