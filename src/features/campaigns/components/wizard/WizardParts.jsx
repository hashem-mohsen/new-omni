// =============================================================
// Side card used by the wizard (summary / coverage / ready)
//   <SideCard title="Campaign summary" badge={<CampaignStatus …/>}>…</SideCard>
// Numbered headings + error lines come from shared SectionHeading / FieldError.
// =============================================================
export function SideCard({ title, badge, children }) {
  return (
    <section className="omni-side-card">
      <header className="omni-side-card__header">
        <h2>{title}</h2>
        {badge}
      </header>
      {children}
    </section>
  )
}
