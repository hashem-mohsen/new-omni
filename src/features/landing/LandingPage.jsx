// =============================================================
// <LandingPage /> – public marketing page on "/" (Figma "OMNI — 3")
// -------------------------------------------------------------
// Rendered outside the app frame (no sidebar). Always light (L09),
// English only (L04), desktop design 1440px wide (smaller screens
// stack – no Figma for them, L02). Every section lives in ./components.
// =============================================================
import { useLayoutEffect, useRef } from 'react'
import { Hero, TrustedStrip } from './components/Hero'
import InboxSection from './components/InboxSection'
import TeamSection from './components/TeamSection'
import CampaignsSection from './components/CampaignsSection'
import { FinalCta, LandingFooter, PricingSection, TrustSection } from './components/BottomSections'
import './Landing.scss'

// The design is a 1440px frame. Between 1200 and 1440px (e.g. a laptop
// with 125–150% Windows scaling) the whole page is scaled down so it
// keeps the Figma layout instead of clipping; below 1200 it stacks.
const FRAME = 1440
const MIN_SCALED = 1200

function useFitToFrame() {
  const ref = useRef(null)

  useLayoutEffect(() => {
    const fit = () => {
      const width = document.documentElement.clientWidth
      ref.current.style.zoom = width >= MIN_SCALED && width < FRAME ? String(width / FRAME) : ''
    }
    fit()
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [])

  return ref
}

function LandingPage() {
  const ref = useFitToFrame()

  return (
    <div ref={ref} className="landing" dir="ltr" lang="en">
      <Hero />
      <main>
        <TrustedStrip />
        <InboxSection />
        <TeamSection />
        <CampaignsSection />
        <TrustSection />
        <PricingSection />
        <FinalCta />
      </main>
      <LandingFooter />
    </div>
  )
}

export default LandingPage
