// =============================================================
// Automation – small parts shared by the pages
//   <AutomationLoading />    loading / error card while the store loads (as on Calls)
//   <AutomationEmpty />      "No flows yet" (automation icon in a circle + buttons)
//   <AutomationNoResults />  "No flows match “…”" inside the table
//   <StatusPill />           Active · Paused · Draft
//   <ChannelLabel />         WhatsApp logo + name
//   <EditedCell />           "Nov 14" / "by Amina Khalil"
// The compact empty look reuses the Contacts empty-state classes.
// =============================================================
import { useTranslation } from 'react-i18next'
import EmptyState from '@/shared/components/EmptyState/EmptyState'
import Button from '@/shared/components/Button/Button'
import Icon from '@/shared/components/Icon/Icon'
import Pill from '@/shared/components/Pill/Pill'
import PlatformMark from '@/shared/components/PlatformMark/PlatformMark'
import { useContactText } from '@/features/contacts/useContactText'
import { useAutomation } from '../automationStore'
import { STATUS_TONES } from '../automation.utils'

const NO_CHANNELS = []

export function AutomationLoading() {
  const { t } = useTranslation()
  const { error, reload } = useAutomation()
  return (
    <section className="omni-automation__card" aria-busy={!error}>
      <EmptyState icon={error ? 'alert-triangle' : 'automation'} title={t(error ? 'automation.loadError' : 'automation.loading')}>
        {error && (
          <Button variant="primary" onClick={reload}>
            {t('automation.retry')}
          </Button>
        )}
      </EmptyState>
    </section>
  )
}

// actions: [{ label, onClick, primary? }]
export function AutomationEmpty({ title, description, actions }) {
  return (
    <EmptyState
      className="omni-contacts-empty"
      illustration={
        <span className="omni-contacts-empty__icon" aria-hidden="true">
          <Icon name="automation" size={20} />
        </span>
      }
      title={title}
      description={description}
    >
      <div className="omni-contacts-empty__actions">
        {actions.map((action) => (
          <Button key={action.label} variant={action.primary ? 'primary' : 'secondary'} onClick={action.onClick}>
            {action.label}
          </Button>
        ))}
      </div>
    </EmptyState>
  )
}

export function AutomationNoResults({ query, onClear }) {
  const { t } = useTranslation()
  return (
    <EmptyState
      className="omni-contacts-empty omni-contacts-empty--search"
      illustration={<Icon name="search" size={22} className="omni-contacts-empty__search" />}
      title={t('automation.noResults.title', { query })}
      description={t('automation.noResults.description')}
    >
      <div className="omni-contacts-empty__actions">
        <Button onClick={onClear}>{t('automation.clearSearch')}</Button>
      </div>
    </EmptyState>
  )
}

export function StatusPill({ status }) {
  const { t } = useTranslation()
  return (
    <Pill tone={STATUS_TONES[status]} size="sm" dot>
      {t(`automation.status.${status}`)}
    </Pill>
  )
}

export function ChannelLabel({ channel }) {
  const { t } = useTranslation()
  return (
    <span className="omni-automation-channel">
      <PlatformMark platform={channel} variant="social" size={16} />
      {t(`automation.channels.${channel}`)}
    </span>
  )
}

export function EditedCell({ item, showBy = true }) {
  const { t } = useTranslation()
  const text = useContactText(NO_CHANNELS)
  return (
    <span className="omni-automation-cell__text">
      <span className="omni-automation-cell__value">{text.day(item.editedAt)}</span>
      {showBy && item.editedBy && <span className="omni-automation-cell__sub">{t('automation.by', { name: item.editedBy })}</span>}
    </span>
  )
}

// Name cell: automation icon tile · name · sub line (opens the item)
export function NameCell({ name, sub, onOpen }) {
  const content = (
    <>
      <span className="omni-automation-icon" aria-hidden="true">
        <Icon name="automation" size={14} />
      </span>
      <span className="omni-automation-cell__text">
        <bdi className="omni-automation-cell__name">{name}</bdi>
        {sub && (
          <span className="omni-automation-cell__sub" dir="auto">
            {sub}
          </span>
        )}
      </span>
    </>
  )
  return onOpen ? (
    <button type="button" className="omni-automation-cell" onClick={onOpen}>
      {content}
    </button>
  ) : (
    <span className="omni-automation-cell">{content}</span>
  )
}
