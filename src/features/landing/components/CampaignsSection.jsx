// =============================================================
// Campaigns – "LAUNCH CAMPAIGNS / ACROSS EVERY PLATFORM."
//   outline marquee · heading · 4 steps around the wizard mock
// The wizard mock is scaled ×1.1 in Figma – values include it.
// =============================================================
// Brand-coloured icons: loaded as images so the Icon registry doesn't
// turn them into one-colour glyphs
import { useState } from 'react'
import whatsappIcon from '@/assets/icons/whatsapp-color.svg'
import instagramIcon from '@/assets/icons/instagram.svg'
import messengerIcon from '@/assets/icons/massenger.svg'
import { Mark } from './LandingParts'
import { CAMPAIGN_PLATFORMS, CAMPAIGN_STATS, CAMPAIGN_STEPS, MARQUEE, WIZARD_STEPS } from '../landing.data'

const PLATFORM_ICONS = { whatsapp: whatsappIcon, instagram: instagramIcon, messenger: messengerIcon }

function WizardMock() {
  return (
    <div className="landing-wizard" aria-hidden="true">
      <div className="landing-wizard__head">
        <div>
          <span className="landing-wizard__crumb">Campaigns / New</span>
          <span className="landing-wizard__name">
            Summer early access <span className="landing-tag landing-tag--draft">Draft</span>
          </span>
        </div>
        <div className="landing-wizard__steps">
          {WIZARD_STEPS.map((step) => (
            <span key={step.label} className={`landing-wizard__step ${step.active ? 'is-active' : ''} ${step.done ? 'is-done' : ''}`}>
              {step.done && '✓ '}
              {step.label}
            </span>
          ))}
        </div>
      </div>

      <div className="landing-wizard__body">
        <span className="landing-wizard__section">Platforms &amp; moderators</span>
        <div className="landing-wizard__platforms">
          {CAMPAIGN_PLATFORMS.map((platform) => (
            <div key={platform.id} className="landing-wizard__platform">
              <img className="landing-wizard__icon" src={PLATFORM_ICONS[platform.id]} alt="" width={26} height={26} />
              <span className="landing-wizard__platform-name">{platform.name}</span>
              <span className="landing-wizard__mods">
                {platform.moderators.map((mod) => (
                  <span key={mod.name} className="landing-wizard__mod">
                    <Mark initials={mod.initials} tone={mod.tone} size={15} />
                    {mod.name}
                  </span>
                ))}
              </span>
            </div>
          ))}
          <div className="landing-wizard__platform is-off">
            <span className="landing-toggle landing-toggle--sm" />
            <span className="landing-code landing-code--md">EM</span>
            <span className="landing-wizard__platform-name">Email</span>
            <span className="landing-wizard__excluded">Not included</span>
          </div>
        </div>

        <div className="landing-wizard__info">
          <span>
            <small>Launch</small>
            June 14 · 10:00 AM
          </span>
          <span>
            <small>Team</small>3 moderators
          </span>
        </div>

        <div className="landing-wizard__stats">
          {CAMPAIGN_STATS.map((stat) => (
            <span key={stat.label}>
              <strong>{stat.value}</strong>
              <small>{stat.label}</small>
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}

function CampaignsSection() {
  // 03 is highlighted in Figma
  const [active, setActive] = useState(CAMPAIGN_STEPS.findIndex((step) => step.highlight))
  const marquee = MARQUEE.flatMap((word) => [word, '✦'])

  return (
    <section id="landing-section-channels" className="landing-campaigns" aria-labelledby="landing-campaigns-title">
      <div className="landing-campaigns__marquee" aria-hidden="true">
        {[...marquee, ...marquee].map((word, index) => (
          <span key={index}>{word}</span>
        ))}
      </div>

      <div className="landing-campaigns__intro">
        <h2 id="landing-campaigns-title" className="landing-campaigns__title">
          <span>Launch campaigns</span>
          <span className="landing-campaigns__subtitle">Across every platform.</span>
        </h2>
        <p className="landing-campaigns__text">
          Plan it, pick the platforms, put a team behind each one,
          <br />
          and track what comes back.
        </p>
      </div>

      <div className="landing-campaigns__stage">
        <span className="landing-campaigns__glow" aria-hidden="true" />
        {/* Selectable – the wizard image stays the same until each step gets its own */}
        <ol className="landing-steps">
          {CAMPAIGN_STEPS.map((step, index) => (
            <li key={step.number} className={`landing-steps__item landing-steps__item--${index + 1}`}>
              <button
                type="button"
                className={`landing-steps__button ${index === active ? 'is-gold' : ''}`}
                aria-pressed={index === active}
                onClick={() => setActive(index)}
              >
                <span className="landing-steps__number">{step.number}</span>
                <span className="landing-steps__text">{step.text}</span>
              </button>
            </li>
          ))}
        </ol>
        <div className="landing-campaigns__card">
          {[1, 2, 3, 4].map((dot) => (
            <span key={dot} className={`landing-campaigns__dot landing-campaigns__dot--${dot}`} aria-hidden="true" />
          ))}
          <WizardMock />
        </div>
      </div>
    </section>
  )
}

export default CampaignsSection
