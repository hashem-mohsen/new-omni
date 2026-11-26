// =============================================================
// Small building blocks shared by the landing sections
//   <SectionLabel>05 — Pricing</SectionLabel>   gold rule + eyebrow
//   <Mark initials="LO" tone="navy" size={40} />  initials avatar
//   <ChannelCode code="WA" />                     "WA" channel chip
//   <CtaButton variant="primary">Book a demo</CtaButton>
// Buttons / links do nothing yet (decision L06), except navbar "Log in" → auth (GAP-015).
// =============================================================
import Icon from '@/shared/components/Icon/Icon'

export function SectionLabel({ tone = 'light', children }) {
  return <p className={`landing-label landing-label--${tone}`}>{children}</p>
}

// tone: navy | soft | gold
export function Mark({ initials, tone = 'soft', size = 32, className = '' }) {
  return (
    <span
      className={`landing-mark landing-mark--${tone} ${className}`}
      style={{ '--mark-size': `${size}px` }}
      aria-hidden="true"
    >
      {initials}
    </span>
  )
}

export function ChannelCode({ code, className = '' }) {
  return <span className={`landing-code ${className}`}>{code}</span>
}

// variant: primary (navy) | secondary (white) | gold
export function CtaButton({ variant = 'primary', size = 'md', arrow = true, className = '', onClick, children }) {
  return (
    <button type="button" className={`landing-btn landing-btn--${variant} landing-btn--${size} ${className}`} onClick={onClick}>
      {children}
      {arrow && <Icon name="arrow-right" size={size === 'lg' ? 15 : 13} />}
    </button>
  )
}

// Text link that goes nowhere yet (L06)
export function InertLink({ className = '', children }) {
  return (
    <button type="button" className={`landing-link ${className}`}>
      {children}
    </button>
  )
}
