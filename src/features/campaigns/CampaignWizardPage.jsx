// =============================================================
// <CampaignWizardPage /> – create / edit a campaign in 4 steps (Figma D1–D4)
// -------------------------------------------------------------
//   /campaigns/new                 new (optional ?type=ramadan from a template)
//   /campaigns/:id/edit            edit; drafts resume at the first unfinished step
//   /campaigns/:id/edit?step=review   "View" from the list
// Layout: <TopBar /> (with the <Stepper />) · card: step content | side card · sticky footer.
// The side card changes per step: summary → summary → coverage → ready.
// Leaving with unsaved changes asks first (useUnsavedChanges).
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import TopBar from '@/layout/TopBar/TopBar'
import Stepper from '@/shared/components/Stepper/Stepper'
import Button from '@/shared/components/Button/Button'
import DetailsStep from './components/wizard/DetailsStep'
import AccountsStep from './components/wizard/AccountsStep'
import AgentsStep from './components/wizard/AgentsStep'
import ReviewStep from './components/wizard/ReviewStep'
import CampaignSummary from './components/wizard/CampaignSummary'
import CoverageCard from './components/wizard/CoverageCard'
import ReadyCard from './components/wizard/ReadyCard'
import ActionBar from '@/shared/components/ActionBar/ActionBar'
import UnsavedChangesDialog from '@/shared/components/UnsavedChangesDialog/UnsavedChangesDialog'
import { useUnsavedChanges } from '@/shared/hooks/useUnsavedChanges'
import { useCampaigns } from './campaignsStore'
import { CAMPAIGN_TYPES } from './campaigns.mock'
import {
  accountsInActiveCampaigns,
  dateStatus,
  detailsErrors,
  getStatus,
  groupByPlatform,
  suggestedAgents,
  uncoveredAccounts,
} from './campaigns.utils'
import './Campaigns.scss'

const STEPS = ['details', 'accounts', 'agents', 'review']

// Where a saved draft should resume
function firstUnfinishedStep(campaign) {
  if (Object.keys(detailsErrors(campaign)).length) return 0
  if (!campaign.accountIds.length) return 1
  if (!campaign.agentIds.length) return 2
  return 3
}

function CampaignWizard({ initial, initialStep, isEdit }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { campaigns, saveCampaign } = useCampaigns()
  const [campaign, setCampaign] = useState(initial)
  const [step, setStep] = useState(initialStep)
  const [showErrors, setShowErrors] = useState(false)
  const [autoPicked, setAutoPicked] = useState([]) // agents pre-selected on step 3
  const [agentTab, setAgentTab] = useState('suggested')

  const update = (changes) => setCampaign((current) => ({ ...current, ...changes }))
  const guard = useUnsavedChanges(JSON.stringify(campaign) !== JSON.stringify(initial))
  const stepId = STEPS[step]
  const pageTitle = t(isEdit ? 'campaigns.wizard.editTitle' : 'campaigns.wizard.title')
  const uncovered = uncoveredAccounts(campaign.accountIds, campaign.agentIds)
  // Editing a live / finished campaign must not turn it back into a draft
  const canSaveDraft = !isEdit || getStatus(initial) === 'draft'

  const stepValid = {
    details: Object.keys(detailsErrors(campaign)).length === 0,
    accounts: campaign.accountIds.length > 0,
    agents: campaign.agentIds.length > 0,
    review: true,
  }

  const goTo = (index) => {
    // Entering "Agents" for the first time: pre-select who already handles the accounts
    if (STEPS[index] === 'agents' && campaign.agentIds.length === 0) {
      const picked = suggestedAgents(campaign.accountIds).map((agent) => agent.id)
      update({ agentIds: picked })
      setAutoPicked(picked)
    }
    setShowErrors(false)
    setStep(index)
    window.scrollTo({ top: 0 })
  }

  const next = () => (stepValid[stepId] ? goTo(step + 1) : setShowErrors(true))

  const persist = (asDraft) => {
    saveCampaign({
      ...campaign,
      name: campaign.name.trim() || t('campaigns.wizard.untitled'),
      type: campaign.type ?? 'custom',
      startDate: campaign.startDate || null,
      endDate: campaign.endDate || null,
      draft: asDraft,
    })
    guard.allow(() => navigate('/campaigns'))
  }

  // ---------- footer text per step ----------
  const groups = groupByPlatform(campaign.accountIds)
  const futureStatus = dateStatus(campaign)
  const footer = {
    details: {
      title: t('campaigns.wizard.footer.step', { current: 1, total: STEPS.length, name: t('campaigns.wizard.steps.details') }),
      subtitle: t('campaigns.wizard.footer.draftHint'),
    },
    accounts: {
      title: t('campaigns.wizard.footer.accounts', { count: campaign.accountIds.length }),
      subtitle: groups.map((group) => `${t(`campaigns.platforms.${group.platform}`)} ${group.accounts.length}`).join(' · '),
    },
    agents: {
      title: t('campaigns.wizard.footer.agents', { count: campaign.agentIds.length }),
      subtitle: t('campaigns.wizard.footer.covered', {
        covered: campaign.accountIds.length - uncovered.length,
        total: campaign.accountIds.length,
      }),
    },
    review: {
      title: t('campaigns.wizard.footer.ready'),
      subtitle: futureStatus && t('campaigns.wizard.footer.statusAfter', { status: t(`campaigns.status.${futureStatus}`) }),
    },
  }[stepId]

  const side = {
    details: <CampaignSummary campaign={campaign} step={step} onChange={update} />,
    accounts: <CampaignSummary campaign={campaign} step={step} onChange={update} />,
    agents: (
      <CoverageCard
        campaign={campaign}
        uncovered={uncovered}
        onChange={update}
        onChooseAgent={() => {
          setAgentTab('all')
          document.getElementById('agents-list')?.focus()
        }}
      />
    ),
    review: <ReadyCard campaign={campaign} uncovered={uncovered} />,
  }[stepId]

  return (
    <div className="omni-wizard">
      <div className="omni-wizard__page">
        <TopBar
          breadcrumb={[
            { label: t('sidebar.sections.engage') },
            { label: t('campaigns.title'), to: '/campaigns' },
            { label: pageTitle },
          ]}
          title={pageTitle}
          subtitle={t(`campaigns.wizard.subtitles.${stepId}`)}
          actions={
            <Stepper
              label={t('campaigns.wizard.stepsLabel')}
              steps={STEPS.map((id) => t(`campaigns.wizard.steps.${id}`))}
              current={step}
              onStepClick={goTo}
            />
          }
        />

        <div className="omni-wizard__grid">
          <div className="omni-wizard__main">
            {stepId === 'details' && <DetailsStep campaign={campaign} onChange={update} showErrors={showErrors} />}
            {stepId === 'accounts' && (
              <AccountsStep
                campaign={campaign}
                onChange={update}
                showErrors={showErrors}
                inUse={accountsInActiveCampaigns(campaigns, campaign.id)}
              />
            )}
            {stepId === 'agents' && (
              <AgentsStep
                campaign={campaign}
                onChange={update}
                showErrors={showErrors}
                autoPicked={autoPicked}
                onUndo={() => {
                  update({ agentIds: campaign.agentIds.filter((id) => !autoPicked.includes(id)) })
                  setAutoPicked([])
                }}
                tab={agentTab}
                onTabChange={setAgentTab}
              />
            )}
            {stepId === 'review' && <ReviewStep campaign={campaign} onEdit={goTo} />}
          </div>
          <aside className="omni-wizard__side">{side}</aside>
        </div>
      </div>

      <ActionBar title={footer.title} subtitle={footer.subtitle}>
        {step === 0 ? (
          <Button variant="ghost" onClick={() => navigate('/campaigns')}>
            {t('campaigns.wizard.cancel')}
          </Button>
        ) : (
          <Button variant="ghost" icon="arrow-left" onClick={() => goTo(step - 1)}>
            {t('campaigns.wizard.back')}
          </Button>
        )}
        {canSaveDraft && <Button onClick={() => persist(true)}>{t('campaigns.wizard.saveDraft')}</Button>}
        {stepId === 'review' ? (
          <Button variant="primary" icon="check" onClick={() => persist(false)}>
            {t(isEdit && !canSaveDraft ? 'campaigns.wizard.saveChanges' : 'campaigns.wizard.create')}
          </Button>
        ) : (
          <Button variant="primary" iconEnd="arrow-right" onClick={next}>
            {t('campaigns.wizard.continue')}
          </Button>
        )}
      </ActionBar>

      {guard.blocked && <UnsavedChangesDialog onStay={guard.stay} onDiscard={guard.leave} />}
    </div>
  )
}

// Resolves the route (new / edit / template) and mounts a fresh wizard
function CampaignWizardPage() {
  const { t } = useTranslation()
  const { id } = useParams()
  const [params] = useSearchParams()
  const { campaigns } = useCampaigns()

  if (id) {
    const existing = campaigns.find((campaign) => campaign.id === id)
    if (!existing) return <Navigate to="/campaigns" replace />
    const initial = { ...existing, startDate: existing.startDate ?? '', endDate: existing.endDate ?? '' }
    const step = params.get('step') === 'review' ? 3 : getStatus(existing) === 'draft' ? firstUnfinishedStep(initial) : 0
    return <CampaignWizard key={id} initial={initial} initialStep={step} isEdit />
  }

  // Template shortcut: "?type=ramadan" → type picked + "Ramadan 2026" as the name
  const template = CAMPAIGN_TYPES.some((type) => type.id === params.get('type')) ? params.get('type') : null
  const initial = {
    name: template && template !== 'custom' ? `${t(`campaigns.types.${template}`)} ${new Date().getFullYear()}` : '',
    type: template,
    description: '',
    startDate: '',
    endDate: '',
    accountIds: [],
    agentIds: [],
  }
  return <CampaignWizard key={template ?? 'new'} initial={initial} initialStep={0} isEdit={false} />
}

export default CampaignWizardPage
