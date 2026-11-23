// =============================================================
// 06 Built for trust · 07 Pricing · 08 Final CTA · 09 Footer
// =============================================================
import Icon from '@/shared/components/Icon/Icon'
import { CtaButton, InertLink, SectionLabel } from './LandingParts'
import { FOOTER_COLUMNS, PILLARS, PLANS } from '../landing.data'

const PLAN_BUTTONS = { essentials: 'secondary', growth: 'gold', enterprise: 'primary' }

export function TrustSection() {
  return (
    <section className="landing-trust" aria-labelledby="landing-trust-title">
      <div className="landing-shell">
        <SectionLabel>04 — Built for trust</SectionLabel>
        <h2 id="landing-trust-title" className="landing-display landing-trust__title">
          Built for businesses
          <br />
          that take customers
          <br />
          seriously.
        </h2>
      </div>
      <span className="landing-trust__stripe" aria-hidden="true" />

      <ul className="landing-pillars">
        {PILLARS.map((pillar) => (
          <li key={pillar.number} className={`landing-pillars__item ${pillar.highlight ? 'is-gold' : ''}`}>
            <div className="landing-shell landing-pillars__inner">
              <span className="landing-pillars__number">{pillar.number}</span>
              <span className="landing-pillars__copy">
                <span className="landing-pillars__title">{pillar.title}</span>
                <span className="landing-pillars__text">{pillar.text}</span>
              </span>
              <span className="landing-pillars__arrow" aria-hidden="true">
                →
              </span>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function PricingSection() {
  return (
    <section id="landing-section-pricing" className="landing-pricing" aria-labelledby="landing-pricing-title">
      <div className="landing-shell">
        <SectionLabel>05 — Pricing</SectionLabel>
        <h2 id="landing-pricing-title" className="landing-display landing-display--split landing-pricing__title">
          <span>Choose the plan</span>
          <span className="landing-outline landing-display__right">That fits your team.</span>
        </h2>
        <p className="landing-pricing__text">Start with what you need today. Expand as your team grows.</p>

        <div className="landing-plans">
          {PLANS.map((plan, index) => (
            <article key={plan.id} className={`landing-plan landing-plan--${plan.id}`}>
              <span className="landing-plan__index" aria-hidden="true">
                {String(index + 1).padStart(2, '0')}
              </span>
              <p className="landing-plan__name">
                {plan.title}
                {plan.badge && <span className="landing-plan__badge">{plan.badge}</span>}
              </p>
              <p className="landing-plan__price">{plan.price}</p>
              <p className="landing-plan__note">{plan.priceNote}</p>
              <p className="landing-plan__description">{plan.description}</p>
              <CtaButton variant={PLAN_BUTTONS[plan.id]} size="lg" className="landing-plan__cta">
                {plan.cta}
              </CtaButton>
              <p className="landing-plan__features-title">{plan.featuresTitle}</p>
              <ul className="landing-plan__features">
                {plan.features.map((feature) => (
                  <li key={feature}>
                    <span className="landing-plan__check">
                      <Icon name="check" size={10} />
                    </span>
                    {feature}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        <p className="landing-pricing__help">
          Not sure which plan fits? <InertLink className="landing-pricing__help-link">Talk to sales →</InertLink>
        </p>
      </div>
    </section>
  )
}

export function FinalCta() {
  return (
    <section className="landing-cta" aria-labelledby="landing-cta-title">
      <span className="landing-cta__orbit landing-cta__orbit--outer" aria-hidden="true" />
      <span className="landing-cta__orbit landing-cta__orbit--inner" aria-hidden="true" />
      <div className="landing-shell">
        <SectionLabel tone="dark">06 — Get started</SectionLabel>
        <h2 id="landing-cta-title" className="landing-display landing-cta__title">
          <span>Bring every</span>
          <span>conversation</span>
          <span className="landing-cta__highlight">into one workspace.</span>
        </h2>
        <div className="landing-cta__actions">
          <CtaButton variant="primary">Book a demo</CtaButton>
          <CtaButton variant="secondary">Talk to sales</CtaButton>
        </div>
      </div>
    </section>
  )
}

export function LandingFooter() {
  return (
    <footer className="landing-footer">
      <div className="landing-shell">
        <div className="landing-footer__top">
          <div className="landing-footer__brand">
            <span className="landing-footer__logo">
              <Icon name="omni-mark" size={28} />
              OMNI
            </span>
            <p>The complete workspace for customer conversations, teams and campaigns.</p>
          </div>
          <nav className="landing-footer__columns" aria-label="Footer">
            {FOOTER_COLUMNS.map((column) => (
              <div key={column.title} className="landing-footer__column">
                <p className="landing-footer__heading">{column.title}</p>
                <ul>
                  {column.links.map((link) => (
                    <li key={link}>
                      <InertLink>{link}</InertLink>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
        <div className="landing-footer__bottom">
          <span className="landing-footer__copyright">© 2026 OMNI. All rights reserved.</span>
          <span className="landing-footer__tagline">Clear conversations. Stronger relationships.</span>
        </div>
      </div>
      <span className="landing-footer__wordmark" aria-hidden="true">
        OMNI
      </span>
    </footer>
  )
}
