// =============================================================
// <ThemePreview colors font size radius shadow /> – live preview card
// (Figma "Edit theme — Preview: Workspace (Inbox / Contacts / Campaigns /
// Reports) / Website")
//   Preview                                    [Workspace | Website]
//   ┌ N Nile Retail ──────────────────────────────────────────────┐
//   │ Inbox · Contacts · Campaigns · Reports │ the picked screen   │
//   └─────────────────────────────────────────────────────────────┘
//   ■ ■ ■ ■ ■ ■   the 6 colours
// Sample content is fixed (GAP-P01); only the theme values change. The
// colours come in as CSS variables on the frame.
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Icon from '@/shared/components/Icon/Icon'
import Panel from '@/shared/components/Panel/Panel'
import SegmentedTabs from '@/shared/components/SegmentedTabs/SegmentedTabs'
import { COLOR_FIELDS, textOn } from '../appearance.utils'

const SCREENS = ['inbox', 'contacts', 'campaigns', 'reports']

const CONTACTS = [
  { name: 'Olivia Martin', tag: 'interested', tone: 'primary' },
  { name: 'Noah Williams', tag: 'followUp', tone: 'accent' },
  { name: 'Sophia Brown', tag: 'customer', tone: 'primary' },
  { name: 'Ethan Anderson', tag: 'quote', tone: 'accent' },
]

const CAMPAIGNS = [
  { id: 'winter', progress: 86, status: 'sent', tone: 'primary' },
  { id: 'reminders', progress: 40, status: 'scheduled', tone: 'accent' },
  { id: 'arrivals', progress: 0, status: 'draft', tone: 'muted' },
]

// Messages a day – one bar in the accent colour
const BARS = [52, 70, 56, 84, 64, 36, 78]

const initials = (name) =>
  name
    .split(' ')
    .map((word) => word[0])
    .join('')

function InboxScreen() {
  const { t } = useTranslation()
  return (
    <div className="omni-admin-preview__chat">
      <p className="omni-admin-preview__bubble">{t('admin.appearance.preview.inbox.incoming')}</p>
      <p className="omni-admin-preview__bubble is-out">{t('admin.appearance.preview.inbox.reply')}</p>
      <p className="omni-admin-preview__bubble">{t('admin.appearance.preview.inbox.thanks')}</p>
      <span className="omni-admin-preview__tag is-accent">{t('admin.appearance.preview.inbox.tag')}</span>
      <div className="omni-admin-preview__composer">
        <span className="omni-admin-preview__input">{t('admin.appearance.preview.inbox.placeholder')}</span>
        <span className="omni-admin-preview__button">{t('admin.appearance.preview.inbox.send')}</span>
      </div>
    </div>
  )
}

function ContactsScreen() {
  const { t } = useTranslation()
  return (
    <div className="omni-admin-preview__stack">
      <div className="omni-admin-preview__toolbar">
        <span className="omni-admin-preview__input">{t('admin.appearance.preview.contacts.search')}</span>
        <span className="omni-admin-preview__button">{t('admin.appearance.preview.contacts.add')}</span>
      </div>
      <ul className="omni-admin-preview__list">
        {CONTACTS.map((contact) => (
          <li key={contact.name}>
            <span className="omni-admin-preview__avatar">{initials(contact.name)}</span>
            <span className="omni-admin-preview__name">{contact.name}</span>
            <span className={`omni-admin-preview__tag is-${contact.tone}`}>{t(`admin.appearance.preview.contacts.tags.${contact.tag}`)}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function CampaignsScreen() {
  const { t } = useTranslation()
  return (
    <div className="omni-admin-preview__stack">
      <div className="omni-admin-preview__toolbar">
        <span className="omni-admin-preview__heading">{t('admin.appearance.preview.campaigns.title')}</span>
        <span className="omni-admin-preview__button">{t('admin.appearance.preview.campaigns.new')}</span>
      </div>
      {CAMPAIGNS.map((campaign) => (
        <div key={campaign.id} className="omni-admin-preview__surface omni-admin-preview__campaign">
          <span className="omni-admin-preview__row">
            <span className="omni-admin-preview__name">{t(`admin.appearance.preview.campaigns.items.${campaign.id}`)}</span>
            <span className={`omni-admin-preview__tag is-${campaign.tone}`}>{t(`admin.appearance.preview.campaigns.status.${campaign.status}`)}</span>
          </span>
          {campaign.progress > 0 && (
            <span className={`omni-admin-preview__progress is-${campaign.tone}`}>
              <span style={{ width: `${campaign.progress}%` }} />
            </span>
          )}
        </div>
      ))}
    </div>
  )
}

function ReportsScreen() {
  const { t } = useTranslation()
  const stats = [
    ['conversations', '1,248'],
    ['resolved', '86%'],
    ['reply', '4m'],
  ]
  return (
    <div className="omni-admin-preview__stack">
      <div className="omni-admin-preview__stats">
        {stats.map(([id, value]) => (
          <span key={id} className="omni-admin-preview__surface omni-admin-preview__stat">
            <span className="omni-admin-preview__muted">{t(`admin.appearance.preview.reports.${id}`)}</span>
            <strong>{value}</strong>
          </span>
        ))}
      </div>
      <div className="omni-admin-preview__surface omni-admin-preview__chart">
        <span className="omni-admin-preview__heading">{t('admin.appearance.preview.reports.chart')}</span>
        <span className="omni-admin-preview__bars" aria-hidden="true">
          {BARS.map((height, index) => (
            <span key={index} className={index === 3 ? 'is-accent' : ''} style={{ height: `${height}%` }} />
          ))}
        </span>
      </div>
    </div>
  )
}

const SCREEN_VIEWS = { inbox: InboxScreen, contacts: ContactsScreen, campaigns: CampaignsScreen, reports: ReportsScreen }

function WorkspacePreview() {
  const { t } = useTranslation()
  const [screen, setScreen] = useState('inbox')
  const Screen = SCREEN_VIEWS[screen]
  return (
    <div className="omni-admin-preview__workspace">
      <nav className="omni-admin-preview__nav" aria-label={t('admin.appearance.preview.navLabel')}>
        {SCREENS.map((id) => (
          <button key={id} type="button" className={screen === id ? 'is-active' : ''} aria-pressed={screen === id} onClick={() => setScreen(id)}>
            {t(`admin.appearance.preview.screens.${id}`)}
          </button>
        ))}
      </nav>
      <div className="omni-admin-preview__content">
        <Screen />
      </div>
    </div>
  )
}

function WebsitePreview() {
  const { t } = useTranslation()
  return (
    <div className="omni-admin-preview__website">
      <div className="omni-admin-preview__hero">
        <span className="omni-admin-preview__tag is-accent">{t('admin.appearance.preview.website.tag')}</span>
        <strong className="omni-admin-preview__title">{t('admin.appearance.preview.website.title')}</strong>
        <span className="omni-admin-preview__muted">{t('admin.appearance.preview.website.text')}</span>
        <span className="omni-admin-preview__actions">
          <span className="omni-admin-preview__button">{t('admin.appearance.preview.website.shop')}</span>
          <span className="omni-admin-preview__button is-outline">{t('admin.appearance.preview.website.contact')}</span>
        </span>
      </div>
      <span className="omni-admin-preview__fab" aria-hidden="true">
        <Icon name="message-square" size={16} />
      </span>
    </div>
  )
}

function ThemePreview({ colors, font, size, radius, shadow }) {
  const { t } = useTranslation()
  const [view, setView] = useState('workspace')
  const style = {
    '--tp-primary': colors.primary,
    '--tp-on-primary': textOn(colors.primary),
    '--tp-accent': colors.accent,
    '--tp-bg': colors.background,
    '--tp-surface': colors.surface,
    '--tp-text': colors.text,
    '--tp-border': colors.border,
    '--tp-radius': `${radius}px`,
    '--tp-shadow': shadow,
    '--tp-size': `${size}px`,
    fontFamily: font,
  }

  return (
    <Panel className="omni-admin-card omni-admin-theme-editor__card omni-admin-preview">
      <header className="omni-admin-preview__header">
        <h2 className="omni-admin-plan-form__title">{t('admin.appearance.preview.title')}</h2>
        <SegmentedTabs
          label={t('admin.appearance.preview.title')}
          value={view}
          items={['workspace', 'website'].map((id) => ({ value: id, label: t(`admin.appearance.preview.views.${id}`) }))}
          onChange={setView}
        />
      </header>

      <section className="omni-admin-preview__frame" style={style} aria-label={t('admin.appearance.preview.frameLabel')}>
        <div className="omni-admin-preview__brand">
          <span className="omni-admin-preview__logo">N</span>
          <strong>{t('admin.appearance.preview.brand')}</strong>
          {view === 'website' && (
            <span className="omni-admin-preview__links">
              <span>{t('admin.appearance.preview.website.links.shop')}</span>
              <span>{t('admin.appearance.preview.website.links.about')}</span>
              <span>{t('admin.appearance.preview.website.links.contact')}</span>
              <span className="omni-admin-preview__button">{t('admin.appearance.preview.website.shop')}</span>
            </span>
          )}
        </div>
        {view === 'workspace' ? <WorkspacePreview /> : <WebsitePreview />}
      </section>

      <div className="omni-admin-preview__swatches" aria-hidden="true">
        {COLOR_FIELDS.map((field) => (
          <span key={field} style={{ background: colors[field] }} title={colors[field]} />
        ))}
      </div>
    </Panel>
  )
}

export default ThemePreview
