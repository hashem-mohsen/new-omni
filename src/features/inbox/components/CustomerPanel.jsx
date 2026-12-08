// =============================================================
// Right column: "Customer details" (Figma CustomerPanel, 258px)
//   profile (avatar, name, "Customer since …", call / email / open)
//   CONTACT INFORMATION · CRM INFORMATION · INTERNAL NOTE · ACTIVITY HISTORY
//   "View complete customer profile ↗"
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Avatar from '@/shared/components/Avatar/Avatar'
import Icon from '@/shared/components/Icon/Icon'
import { useFormat } from '@/shared/hooks/useFormat'
import PlatformMark from '@/shared/components/PlatformMark/PlatformMark'
import { useApiData } from '@/shared/hooks/useApiData'
import { getChatActivity } from '../inbox.api'
import { isToday } from '../inbox.utils'

function Section({ title, action, children }) {
  return (
    <section className="omni-customer__section">
      <header className="omni-customer__section-header">
        <h3>{title}</h3>
        {action}
      </header>
      {children}
    </section>
  )
}

function TextAction({ children }) {
  return (
    <button type="button" className="omni-customer__link">
      {children}
    </button>
  )
}

// API activity event → timeline item. Known kinds use our translations; the
// API's English `text` is the fallback for kinds we don't know yet.
const EVENT_ICONS = { resolved: 'check', reopened: 'clock', open: 'clock', pending: 'clock' }
const toTimelineItem = (event) => ({
  id: `api-${event.id}`,
  type: event.type,
  icon: EVENT_ICONS[event.type] ?? 'message-square',
  fallback: event.text,
  at: event.at,
})

function CustomerPanel({ conversation, onClose, onAddNote }) {
  const { t } = useTranslation()
  const format = useFormat()
  const [note, setNote] = useState('')
  const { contact, assignee, platform } = conversation
  // Activity history + "Customer since" (first message) come from the API;
  // notes added here stay on this page for now (phase I-2)
  const { data: history } = useApiData(getChatActivity, { chatId: conversation.id })
  const since = contact.since ?? history?.firstMessageAt
  const activity = [...conversation.activity, ...(history?.events ?? []).map(toTimelineItem)]
  const dash = '—'

  const when = (date) =>
    isToday(date) ? t('inbox.customer.todayAt', { time: format.time(date) }) : format.date(date)

  const submitNote = (event) => {
    event.preventDefault()
    if (!note.trim()) return
    onAddNote(note.trim())
    setNote('')
  }

  return (
    <aside className="omni-inbox__details" aria-label={t('inbox.customer.title')}>
      <header className="omni-customer__header">
        <h2>{t('inbox.customer.title')}</h2>
        <button
          type="button"
          className="omni-inbox-btn omni-inbox-btn--icon"
          aria-label={t('inbox.customer.hide')}
          title={t('inbox.customer.hide')}
          onClick={onClose}
        >
          <Icon name="panel-right" size={16} flipRtl />
        </button>
      </header>

      <div className="omni-customer__scroll">
        <div className="omni-customer__profile">
          <Avatar name={contact.name} src={contact.photo} color={contact.color} size={48} />
          <p className="omni-customer__name">{contact.name}</p>
          {since && <p className="omni-customer__since">{t('inbox.customer.since', { date: format.monthYear(since) })}</p>}
          <div className="omni-customer__quick">
            {['calls', 'mail', 'external-link'].map((icon, index) => {
              const label = t(`inbox.customer.${['call', 'email', 'open'][index]}`)
              return (
                <button key={icon} type="button" className="omni-inbox-btn omni-inbox-btn--icon" aria-label={label} title={label}>
                  <Icon name={icon} size={15} />
                </button>
              )
            })}
          </div>
        </div>

        <Section title={t('inbox.customer.contact')} action={<TextAction>{t('inbox.customer.edit')}</TextAction>}>
          <dl className="omni-customer__fields">
            <dt>{t('inbox.customer.phone')}</dt>
            <dd>
              <bdi dir="ltr">{contact.phone || dash}</bdi>
            </dd>
            <dt>{t('inbox.customer.emailLabel')}</dt>
            <dd>{contact.email ?? dash}</dd>
            <dt>{t('inbox.customer.customerId')}</dt>
            <dd>{contact.customerId ?? dash}</dd>
            <dt>{t('inbox.customer.source')}</dt>
            <dd className="omni-customer__source">
              <PlatformMark platform={platform} size={16} />
              {t(`inbox.platforms.${platform}`)}
            </dd>
          </dl>
        </Section>

        <Section title={t('inbox.customer.crm')}>
          <dl className="omni-customer__fields omni-customer__fields--split">
            <dt>{t('inbox.customer.status')}</dt>
            <dd>
              <span className={`omni-customer__status omni-customer__status--${contact.crmStatus ?? 'lead'}`}>
                {t(`inbox.customer.statuses.${contact.crmStatus ?? 'lead'}`)}
              </span>
            </dd>
            <dt>{t('inbox.customer.assignedTo')}</dt>
            <dd className="omni-customer__assignee">
              {assignee ? (
                <>
                  <Avatar name={assignee} size={20} />
                  {assignee}
                </>
              ) : (
                t('inbox.customer.unassigned')
              )}
            </dd>
            <dt>{t('inbox.customer.tags')}</dt>
            <dd>
              <TextAction>{t('inbox.customer.addTag')}</TextAction>
            </dd>
          </dl>
          {contact.tags?.length > 0 ? (
            <ul className="omni-customer__tags">
              {contact.tags.map((tag) => (
                <li key={tag}>{tag}</li>
              ))}
            </ul>
          ) : (
            <p className="omni-customer__muted">{t('inbox.customer.noTags')}</p>
          )}
        </Section>

        <Section title={t('inbox.customer.note')}>
          <form className="omni-customer__note" onSubmit={submitNote}>
            <textarea
              value={note}
              rows={3}
              dir={note ? 'auto' : undefined}
              placeholder={t('inbox.customer.notePlaceholder')}
              aria-label={t('inbox.customer.note')}
              onChange={(event) => setNote(event.target.value)}
            />
            <button type="submit" className="omni-inbox-btn omni-inbox-btn--small" disabled={!note.trim()}>
              <Icon name="file-text" size={13} />
              {t('inbox.customer.addNote')}
            </button>
          </form>
        </Section>

        <Section title={t('inbox.customer.activity')} action={<TextAction>{t('inbox.customer.viewAll')}</TextAction>}>
          <ol className="omni-timeline">
            {activity.map((item) => (
              <li key={item.id} className="omni-timeline__item">
                <span className="omni-timeline__icon">
                  <Icon name={item.icon} size={13} />
                </span>
                <span className="omni-timeline__text">
                  <span className="omni-timeline__title">
                    {t(`inbox.customer.activityTypes.${item.type}`, { ...item.params, defaultValue: item.fallback ?? item.type })}
                  </span>
                  {item.text && <span className="omni-timeline__note" dir="auto">{item.text}</span>}
                  <time dateTime={item.at.toISOString()}>{when(item.at)}</time>
                </span>
              </li>
            ))}
          </ol>
        </Section>
      </div>

      <footer className="omni-customer__footer">
        <button type="button" className="omni-inbox-btn omni-customer__profile-btn">
          {t('inbox.customer.fullProfile')}
          <Icon name="external-link" size={14} flipRtl />
        </button>
      </footer>
    </aside>
  )
}

export default CustomerPanel
