// =============================================================
// 01 Navbar + Hero + 02 "Trusted by" strip
//   [Omni logo]   ( Product  Features  Channels  Pricing )   [Log in]
//   social icons on a dashed ellipse around
//   "All your conversations. One place." + 2 CTAs
// =============================================================
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from '@/shared/components/Icon/Icon'
import wordmark from '@/assets/icons/Official OMNI wordmark.svg'
import { AUTH_ROUTES } from '@/features/auth/auth.routes'
import { CtaButton } from './LandingParts'
import { NAV_LINKS, ORBIT_ICONS, TRUSTED_LOGOS } from '../landing.data'

const sectionId = (target) => `landing-section-${target}`

// Smooth scroll to a section of this page (scroll-margin in Landing.scss)
const scrollToSection = (target) =>
  document.getElementById(sectionId(target))?.scrollIntoView({ behavior: 'smooth', block: 'start' })

// The navbar pill follows the section in the middle of the screen
function useActiveSection() {
  const [active, setActive] = useState(NAV_LINKS[0].target)

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting)
        if (visible) setActive(visible.target.id.replace('landing-section-', ''))
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    NAV_LINKS.forEach(({ target }) => {
      const element = document.getElementById(sectionId(target))
      if (element) observer.observe(element)
    })
    return () => observer.disconnect()
  }, [])

  return [active, setActive]
}

// Orbit ellipse in the 1440 hero frame (Figma "Orbit": left 96.34, top 159.62,
// 1231.62 × 497.38) – centre + radii
const ORBIT = { cx: 96.34 + 615.81, cy: 159.62 + 248.69, rx: 615.66, ry: 248.54 }
const ORBIT_SECONDS = 60 // one full turn

// Moves the social icons along the dashed ellipse. Each icon starts at its
// Figma angle; positions are written straight to the DOM (no re-render).
// Respects "reduce motion": the icons then stay where Figma puts them.
function useOrbit(count) {
  const refs = useRef([])

  useEffect(() => {
    const icons = refs.current.slice(0, count)
    const angles = ORBIT_ICONS.map((icon) => Math.atan2((icon.y - ORBIT.cy) / ORBIT.ry, (icon.x - ORBIT.cx) / ORBIT.rx))
    const place = (turn) =>
      icons.forEach((el, index) => {
        if (!el) return
        const angle = angles[index] + turn
        el.style.setProperty('--x', `${ORBIT.cx + ORBIT.rx * Math.cos(angle)}px`)
        el.style.setProperty('--y', `${ORBIT.cy + ORBIT.ry * Math.sin(angle)}px`)
      })

    place(0)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined

    let frame
    const start = performance.now()
    const tick = (now) => {
      place((((now - start) / 1000) / ORBIT_SECONDS) * Math.PI * 2)
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [count])

  return refs
}

export function Hero() {
  const orbitRefs = useOrbit(ORBIT_ICONS.length)
  const [active, setActive] = useActiveSection()

  const go = (target) => {
    setActive(target)
    scrollToSection(target)
  }

  return (
    <header className="landing-hero">
      <nav className="landing-nav" aria-label="Main">
        <img className="landing-nav__logo" src={wordmark} alt="Omni" width={168} height={40} />
        <div className="landing-nav__links">
          {NAV_LINKS.map((link) => (
            <a
              key={link.target}
              href={`#${sectionId(link.target)}`}
              className={`landing-nav__link ${active === link.target ? 'is-active' : ''}`}
              aria-current={active === link.target ? 'true' : undefined}
              onClick={(event) => {
                event.preventDefault()
                go(link.target)
              }}
            >
              {link.label}
            </a>
          ))}
        </div>
        <Link to={AUTH_ROUTES.entry} className="landing-btn landing-btn--primary landing-nav__login">
          Log in
        </Link>
      </nav>

      <div className="landing-hero__stage">
        <div className="landing-hero__orbit" aria-hidden="true">
          {/* Figma "Orbit": 1231.62 × 497.38, 0.3px dashed navy/900 (SVG – CSS can't draw 0.3px) */}
          <svg className="landing-hero__ellipse" viewBox="0 0 1231.62 497.38" fill="none">
            <ellipse
              cx="615.81"
              cy="248.69"
              rx="615.66"
              ry="248.54"
              stroke="currentColor"
              strokeWidth="0.3"
              strokeDasharray="4.737"
            />
          </svg>
          {ORBIT_ICONS.map((icon, index) => (
            <img
              key={icon.id}
              ref={(el) => (orbitRefs.current[index] = el)}
              className="landing-hero__social"
              src={icon.src}
              alt=""
              width={icon.w}
              height={icon.h}
              style={{ '--x': `${icon.x}px`, '--y': `${icon.y}px` }}
            />
          ))}
        </div>

        <div className="landing-hero__content">
          <h1 className="landing-hero__title">
            All your conversations.
            <br />
            One place.
          </h1>
          <p className="landing-hero__text">
            Unify your channels, assign every chat to the right agent, and run campaigns, ads and chatbots from one
            platform.
          </p>
          <div className="landing-hero__actions">
            <CtaButton variant="primary" onClick={() => go('product')}>
              Get a closer look
            </CtaButton>
            <CtaButton variant="secondary" arrow={false} onClick={() => go('pricing')}>
              Find your perfect plan
            </CtaButton>
          </div>
        </div>
      </div>
    </header>
  )
}

export function TrustedStrip() {
  return (
    <section className="landing-trusted" aria-label="Trusted by leading businesses">
      <p className="landing-trusted__label">Trusted by Leading Businesses</p>
      {/* Endless right-to-left marquee: the list is rendered twice and slides by
          one copy (-50%), so a logo leaving on the left re-enters on the right */}
      <div className="landing-trusted__viewport">
        <div className="landing-trusted__track">
          {[0, 1].map((copy) => (
            <ul key={copy} className="landing-trusted__logos" aria-hidden={copy === 1 ? true : undefined}>
              {TRUSTED_LOGOS.map((logo) => (
                <li key={logo.id}>
                  {logo.mask ? (
                    <span
                      className="landing-trusted__mask"
                      role={copy === 0 ? 'img' : undefined}
                      aria-label={copy === 0 ? logo.label : undefined}
                      style={{ '--logo': `url("${logo.mask}")`, width: logo.width, height: logo.height }}
                    />
                  ) : (
                    <Icon name={logo.id} size={logo.size ?? 48} label={copy === 0 ? logo.label : undefined} />
                  )}
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  )
}
