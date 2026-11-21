// =============================================================
// <SectionHeading /> – numbered section title
//   <SectionHeading number={1} title="Select agents" subtitle="Choose one or multiple agents"
//                   action={<Pill size="sm">3 selected</Pill>} />
//   [01]  Select agents                                   [action]
//         Choose one or multiple agents
// Used by the campaign wizard steps and the agent management columns.
// =============================================================
import './SectionHeading.scss'

function SectionHeading({ number, title, subtitle, action, as: Tag = 'h2' }) {
  return (
    <div className="omni-section-heading">
      <span className="omni-section-heading__number" aria-hidden="true">
        {String(number).padStart(2, '0')}
      </span>
      <div className="omni-section-heading__text">
        <Tag>{title}</Tag>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {action && <div className="omni-section-heading__action">{action}</div>}
    </div>
  )
}

export default SectionHeading
