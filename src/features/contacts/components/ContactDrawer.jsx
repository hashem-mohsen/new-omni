// =============================================================
// Contact details drawer (Figma "Contact details (drawer)") – 540 wide
//   header: avatar 52 · name + labels(VIP) · channel mark + phone · company · ✕
//   actions: Open conversation · Edit · Create task · ⋮
//   tabs: Overview | Conversations n | Tasks n | Notes n
//   Overview: details list · Internal notes (+ Add note) · Open tasks ·
//             Recent conversations ("View all" → the matching tab)
// Decisions: Open conversation → that conversation in the inbox (/inbox?chat=…,
// off for manual contacts – they have no conversation); Create task → the
// Create task dialog for this contact (`onCreateTask`); ⋮ and "+ Add" next to
// the labels have no action yet (GAP-19 / GAP-31);
// Tasks: the contact's tasks from omni_contacts/get – empty until their shape
// is known (GAP-TK10);
// the other tabs list the same items as Overview (GAP-18); "+ Add note"
// opens an inline box (GAP-22).
// =============================================================
import { useId, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import Drawer from '@/shared/components/Drawer/Drawer'
import Avatar from '@/shared/components/Avatar/Avatar'
import Button from '@/shared/components/Button/Button'
import Tabs from '@/shared/components/Tabs/Tabs'
import PlatformMark from '@/shared/components/PlatformMark/PlatformMark'
import { TextArea } from '@/shared/components/FormField/FormField'
import { useFormat } from '@/shared/hooks/useFormat'
import { useSession } from '@/shared/session/sessionStore'
import { LabelChips } from './ContactTable'
import { daysAgo, findById, formatPhone, fullName } from '../contacts.utils'

const RECENT = 2

function Section({ title, action, children }) {
  return (
    <section className="omni-contact-section">
      <header className="omni-contact-section__header">
        <h3>{title}</h3>
        {action}
      </header>
      {children}
    </section>
  )
}

function ContactDrawer({ contact, store, text, onClose, onEdit, onAddNote, onCreateTask }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { date, time } = useFormat()
  const { user } = useSession()
  const titleId = useId()
  const panelId = useId()
  const [tab, setTab] = useState('overview')
  const [noteOpen, setNoteOpen] = useState(false)
  const [note, setNote] = useState('')

  const agent = findById(store.agents, contact.agentId)
  const platform = text.platformOf(contact)
  const name = fullName(contact)
  const vipOnly = contact.labels.filter((id) => id === 'vip')
  const contactTasks = []
  const openTasks = contactTasks.filter((task) => !task.completed)

  const saveNote = async (event) => {
    event.preventDefault()
    if (!note.trim()) return
    await onAddNote(contact.id, { text: note.trim(), author: user?.name ?? '' })
    setNote('')
    setNoteOpen(false)
  }

  const viewAll = (target) => (
    <Button variant="link" className="omni-contact-section__link" onClick={() => setTab(target)}>
      {t('contacts.drawer.viewAll')}
    </Button>
  )

  const notes = (list) =>
    list.length ? (
      <ul className="omni-contact-cards">
        {list.map((item) => (
          <li key={item.id} className="omni-contact-card omni-contact-card--note">
            <p dir="auto">{item.text}</p>
            <span>
              {[item.author, item.internal ? text.dayTime(item.at) : text.day(item.at), item.internal && t('contacts.drawer.internal')]
                .filter(Boolean)
                .join(' · ')}
            </span>
          </li>
        ))}
      </ul>
    ) : (
      <p className="omni-contact-section__empty">{t('contacts.drawer.noNotes')}</p>
    )

  const tasks = (list) =>
    list.length ? (
      <ul className="omni-contact-cards">
        {list.map((item) => (
          <li key={item.id} className="omni-contact-card">
            <p dir="auto">{item.title}</p>
            <span>
              {daysAgo(item.dueAt) === 0
                ? t('contacts.drawer.dueToday', { time: time(item.dueAt) })
                : t('contacts.drawer.due', { date: text.day(item.dueAt) })}{' '}
              · {findById(store.agents, item.agentId)?.name ?? t('contacts.unassigned')}
              {item.completed && ` · ${t('tasks.status.completed')}`}
            </span>
          </li>
        ))}
      </ul>
    ) : (
      <p className="omni-contact-section__empty">{t('contacts.drawer.noTasks')}</p>
    )

  const conversations = (list) =>
    list.length ? (
      <ul className="omni-contact-cards">
        {list.map((item) => (
          <li key={item.id} className="omni-contact-card">
            <p dir="auto">“{item.text}”</p>
            <span>
              {[
                t(`contacts.platforms.${platform}`),
                text.day(item.at),
                item.routedTo && t('contacts.drawer.routedTo', { name: item.routedTo }),
                item.vip && 'VIP',
              ]
                .filter(Boolean)
                .join(' · ')}
            </span>
          </li>
        ))}
      </ul>
    ) : (
      <p className="omni-contact-section__empty">{t('contacts.drawer.noConversations')}</p>
    )

  const details = [
    { id: 'phone', value: formatPhone(contact.phone) || contact.handle || '—', ltr: Boolean(contact.phone) },
    { id: 'channel', value: text.channelLabel(contact) },
    { id: 'agent', value: agent ? [agent.name, agent.title].filter(Boolean).join(' · ') : t('contacts.unassigned') },
    { id: 'created', value: date(contact.createdAt) },
    { id: 'last', value: text.lastSeen(contact.lastInteractionAt) },
  ]

  return (
    <Drawer labelledBy={titleId} onClose={onClose} className="omni-contact-drawer">
      <header className="omni-contact-drawer__header">
        <Avatar name={name} size={52} color="navy" />
        <div className="omni-contact-drawer__identity">
          <div className="omni-contact-drawer__name">
            <h2 id={titleId}>
              <bdi>{name}</bdi>
            </h2>
            {vipOnly.length > 0 && <LabelChips ids={vipOnly} labels={store.labels} size="lg" />}
          </div>
          <p className="omni-contact-drawer__meta">
            <PlatformMark platform={platform} variant="social" size={16} />
            <bdi dir={contact.phone ? 'ltr' : undefined}>{text.subtitle(contact)}</bdi>
            {contact.company && (
              <>
                <span aria-hidden="true">·</span>
                <bdi>{contact.company}</bdi>
              </>
            )}
          </p>
        </div>
        <Button variant="ghost" size="sm" icon="x" iconOnly label={t('common.close')} onClick={onClose} />
      </header>

      <div className="omni-contact-drawer__actions">
        <Button variant="primary" disabled={!contact.chatId} onClick={() => navigate(`/inbox?chat=${encodeURIComponent(contact.chatId)}`)}>
          {t('contacts.actions.openConversation')}
        </Button>
        <Button onClick={() => onEdit(contact)}>{t('contacts.drawer.edit')}</Button>
        <Button onClick={() => onCreateTask(contact)}>{t('contacts.actions.createTask')}</Button>
        <Button icon="more-vertical" iconOnly label={t('contacts.drawer.more')} className="omni-contact-drawer__more" />
      </div>

      <Tabs
        label={t('contacts.drawer.tabs.label')}
        value={tab}
        onChange={setTab}
        panelId={panelId}
        className="omni-contact-drawer__tabs"
        items={[
          { value: 'overview', label: t('contacts.drawer.tabs.overview') },
          { value: 'conversations', label: t('contacts.drawer.tabs.conversations', { count: contact.conversations.length }) },
          { value: 'tasks', label: t('contacts.drawer.tabs.tasks', { count: contactTasks.length }) },
          { value: 'notes', label: t('contacts.drawer.tabs.notes', { count: contact.notes.length }) },
        ]}
      />

      <div id={panelId} role="tabpanel" className="omni-contact-drawer__body">
        {tab === 'overview' && (
          <>
            <dl className="omni-contact-details">
              {details.map((row) => (
                <div key={row.id}>
                  <dt>{t(`contacts.drawer.fields.${row.id}`)}</dt>
                  <dd>
                    <bdi dir={row.ltr ? 'ltr' : undefined}>{row.value}</bdi>
                  </dd>
                </div>
              ))}
              <div>
                <dt>{t('contacts.drawer.fields.labels')}</dt>
                <dd className="omni-contact-details__labels">
                  {contact.labels.length > 0 && <LabelChips ids={contact.labels} labels={store.labels} size="lg" />}
                  {/* No action yet (decision GAP-31) */}
                  <Button variant="link" className="omni-contact-section__link">
                    + {t('contacts.drawer.add')}
                  </Button>
                </dd>
              </div>
            </dl>

            <Section
              title={t('contacts.drawer.notes')}
              action={
                <Button variant="link" className="omni-contact-section__link" onClick={() => setNoteOpen(true)}>
                  + {t('contacts.drawer.addNote')}
                </Button>
              }
            >
              {noteOpen && (
                <form className="omni-contact-note-form" onSubmit={saveNote}>
                  <TextArea
                    rows={2}
                    dir="auto"
                    autoFocus
                    value={note}
                    aria-label={t('contacts.drawer.addNote')}
                    placeholder={t('contacts.drawer.notePlaceholder')}
                    onChange={(event) => setNote(event.target.value)}
                  />
                  <div className="omni-contact-note-form__actions">
                    <Button size="sm" onClick={() => setNoteOpen(false)}>
                      {t('common.cancel')}
                    </Button>
                    <Button size="sm" type="submit" variant="primary" disabled={!note.trim()}>
                      {t('contacts.drawer.saveNote')}
                    </Button>
                  </div>
                </form>
              )}
              {notes(contact.notes)}
            </Section>

            <Section title={t('contacts.drawer.openTasks')} action={viewAll('tasks')}>
              {tasks(openTasks.slice(0, RECENT))}
            </Section>

            <Section title={t('contacts.drawer.recentConversations')} action={viewAll('conversations')}>
              {conversations(contact.conversations.slice(0, RECENT))}
            </Section>
          </>
        )}
        {tab === 'conversations' && conversations(contact.conversations)}
        {tab === 'tasks' && tasks(contactTasks)}
        {tab === 'notes' && notes(contact.notes)}
      </div>
    </Drawer>
  )
}

export default ContactDrawer
