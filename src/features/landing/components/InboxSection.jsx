// =============================================================
// 03 Unified inbox
//   NEVER LOSE TRACK / OF A CONVERSATION. (outline, right aligned)
//   static inbox mock (list | chat) overlapping a navy band
//   01 · 02 · 03 feature row
// The mock is scaled ×1.192 in Figma – values below already include it.
// =============================================================
import Icon from '@/shared/components/Icon/Icon'
import { ChannelCode, Mark } from './LandingParts'
import { INBOX_CHATS, INBOX_FEATURES, INBOX_FILTERS } from '../landing.data'

function InboxMock() {
  return (
    <div className="landing-inbox" aria-hidden="true">
      <div className="landing-inbox__list">
        <div className="landing-inbox__head">
          <span className="landing-inbox__title">Inbox</span>
          <span className="landing-inbox__count">128 open</span>
        </div>
        <div className="landing-inbox__filters">
          {INBOX_FILTERS.map((filter, index) => (
            <span key={filter} className={`landing-inbox__filter ${index === 0 ? 'is-active' : ''}`}>
              {filter}
            </span>
          ))}
        </div>
        <ul className="landing-inbox__chats">
          {INBOX_CHATS.map((chat) => (
            <li key={chat.id} className={`landing-chat ${chat.active ? 'is-active' : ''}`}>
              <Mark initials={chat.initials} tone={chat.tone} size={47.68} />
              <div className="landing-chat__body">
                <div className="landing-chat__top">
                  <strong>{chat.name}</strong>
                  <span className="landing-chat__time">{chat.time}</span>
                </div>
                <p className="landing-chat__preview">{chat.preview}</p>
                <div className="landing-chat__meta">
                  <ChannelCode code={chat.channel} />
                  {chat.unassigned ? (
                    <span className="landing-tag landing-tag--gold">Unassigned</span>
                  ) : (
                    <span className="landing-chat__owner">→ {chat.owner}</span>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className="landing-inbox__chat">
        <div className="landing-inbox__chat-head">
          <div className="landing-inbox__contact">
            <Mark initials="LO" tone="navy" size={38.14} />
            <div>
              <div className="landing-inbox__contact-name">
                Lena Ortiz <span className="landing-tag landing-tag--vip">VIP</span>
              </div>
              <span className="landing-inbox__contact-sub">WhatsApp · Northstar Co.</span>
            </div>
          </div>
          <span className="landing-inbox__assignee">
            <Mark initials="AK" tone="gold" size={28.61} />
            Amina Khalil
          </span>
        </div>

        <div className="landing-inbox__messages">
          <p className="landing-bubble">Hi, we’re expanding our support team to 25 moderators.</p>
          <p className="landing-bubble landing-bubble--system">Routed to Amina Khalil · VIP</p>
          <p className="landing-bubble landing-bubble--out">Great — OMNI keeps every conversation assigned as you grow.</p>
          <p className="landing-bubble">Can we keep our existing WhatsApp number?</p>
        </div>

        <div className="landing-inbox__composer">
          <div className="landing-inbox__input">
            Reply on WhatsApp…
            <span className="landing-inbox__send">
              <Icon name="arrow-right" size={16} />
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

function InboxSection() {
  return (
    <section id="landing-section-product" className="landing-unified" aria-labelledby="landing-unified-title">
      <div className="landing-shell">
        <h2 id="landing-unified-title" className="landing-display landing-display--split">
          <span>Never lose track</span>
          <span className="landing-outline landing-display__right">of a conversation.</span>
        </h2>
        <p className="landing-unified__text">
          Monitor and reply to conversations from every connected account — without switching apps.
        </p>
      </div>

      <span className="landing-unified__arrow" aria-hidden="true">
        ↓
      </span>
      <div className="landing-unified__stage">
        <InboxMock />
      </div>

      <div className="landing-unified__band">
        <span className="landing-unified__ring landing-unified__ring--outer" aria-hidden="true" />
        <span className="landing-unified__ring landing-unified__ring--inner" aria-hidden="true" />
        <ol className="landing-shell landing-features">
          {INBOX_FEATURES.map((text, index) => (
            <li key={text} className="landing-features__item">
              <span className="landing-features__number">{String(index + 1).padStart(2, '0')}</span>
              <span className="landing-features__text">{text}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

export default InboxSection
