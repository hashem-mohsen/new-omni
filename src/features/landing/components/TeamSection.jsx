// =============================================================
// 04 Moderators & teams
//   YOUR TEAM. YOUR RULES. / [TOTAL CONTROL] JUST FOR YOU.
//   3 points (left)  |  cream panel + gold disc + moderators table
//                       + floating "Assign conversation" card
// =============================================================
import { useState } from 'react'
import { ChannelCode, Mark } from './LandingParts'
import { LIVE_ACTIVITY, MODERATORS, MODERATOR_TABS, STATUS_LABELS, TEAM_POINTS } from '../landing.data'

function ModeratorsMock() {
  return (
    <div className="landing-mods" aria-hidden="true">
      <div className="landing-mods__head">
        <span className="landing-mods__title">Moderators</span>
        <div className="landing-segment">
          {MODERATOR_TABS.map((tab, index) => (
            <span key={tab} className={index === 0 ? 'is-active' : ''}>
              {tab}
            </span>
          ))}
        </div>
      </div>

      <div className="landing-mods__table">
        <div className="landing-mods__row landing-mods__row--head">
          <span>Moderator</span>
          <span>Channels</span>
          <span>Assigned</span>
          <span>Status</span>
        </div>
        {MODERATORS.map((mod) => (
          <div key={mod.name} className="landing-mods__row">
            <span className="landing-mods__person">
              <Mark initials={mod.initials} tone={mod.tone} size={32} />
              <span>
                <strong>{mod.name}</strong>
                <small>{mod.role}</small>
              </span>
            </span>
            <span className="landing-mods__channels">
              {mod.channels.map((code) => (
                <ChannelCode key={code} code={code} className="landing-code--sm" />
              ))}
            </span>
            <span className="landing-mods__load">
              <strong>{mod.chats} chats</strong>
              <span className="landing-progress">
                <span style={{ width: `${mod.load}%` }} />
              </span>
            </span>
            <span>
              <span className={`landing-status landing-status--${mod.status}`}>{STATUS_LABELS[mod.status]}</span>
            </span>
          </div>
        ))}
      </div>

      <div className="landing-mods__activity">
        <span className="landing-mods__activity-title">Live activity</span>
        {LIVE_ACTIVITY.map((item) => (
          <div key={item.text} className="landing-mods__activity-row">
            <Mark initials={item.initials} size={22} />
            <span className="landing-mods__activity-text">{item.text}</span>
            <span className="landing-chip">{item.tag}</span>
            <span className="landing-mods__activity-time">{item.time}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function AssignCard() {
  return (
    <div className="landing-assign" aria-hidden="true">
      <span className="landing-assign__title">Assign conversation</span>
      <div className="landing-assign__box landing-assign__conversation">
        <Mark initials="MC" size={32} />
        <span>
          <strong>Miles Chen · Instagram</strong>
          <small>“Who owns this reply?”</small>
        </span>
      </div>
      <div className="landing-assign__box landing-assign__option is-selected">
        <Mark initials="AK" tone="gold" size={32} />
        <span>
          <strong>Amina Khalil</strong>
          <small>18 open</small>
        </span>
        <span className="landing-radio is-on" />
      </div>
      <div className="landing-assign__box landing-assign__option">
        <Mark initials="YK" size={32} />
        <span>
          <strong>Yousef Karim</strong>
          <small>14 open</small>
        </span>
        <span className="landing-radio" />
      </div>
      <span className="landing-assign__button">Assign to Amina</span>
      <div className="landing-assign__box landing-assign__vip">
        <span>
          <strong>VIP routing</strong>
          <small>VIPs reach their dedicated moderator</small>
        </span>
        <span className="landing-toggle is-on" />
      </div>
    </div>
  )
}

function TeamSection() {
  const [active, setActive] = useState(0)

  return (
    <section id="landing-section-features" className="landing-team" aria-labelledby="landing-team-title">
      <div className="landing-shell landing-team__intro">
        <h2 id="landing-team-title" className="landing-display landing-team__title">
          <span>Your team. Your rules.</span>
          <span className="landing-team__second">
            <span className="landing-team__tag">Total control</span>
            <span className="landing-outline">Just for you.</span>
          </span>
        </h2>
        <p className="landing-team__text">
          Assign chats to specific moderators, balance the workload, and see who’s handling what — live.
        </p>
        {/* Selectable – the visual stays the same until each point gets its own image */}
        <ol className="landing-points">
          {TEAM_POINTS.map((point, index) => (
            <li key={point.title}>
              <button
                type="button"
                className={`landing-points__item ${index === active ? 'is-active' : ''}`}
                aria-pressed={index === active}
                onClick={() => setActive(index)}
              >
                <span className="landing-points__title">
                  <small>{String(index + 1).padStart(2, '0')}</small>
                  {point.title}
                </span>
                <span className="landing-points__text">{point.text}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>

      <div className="landing-team__visual">
        <span className="landing-team__panel" aria-hidden="true" />
        <span className="landing-team__disc" aria-hidden="true" />
        <ModeratorsMock />
        <AssignCard />
      </div>
    </section>
  )
}

export default TeamSection
