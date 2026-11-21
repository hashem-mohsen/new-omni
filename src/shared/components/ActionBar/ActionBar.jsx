// =============================================================
// <ActionBar /> – sticky bottom bar: status text on the start side,
// buttons on the end side.
//   <ActionBar title="3 agents selected" subtitle="All assignment changes are saved">
//     <Button>Discard changes</Button>
//     <Button variant="primary">Review & save</Button>
//   </ActionBar>
// Put it last inside a full-height column (min-height: 100vh) so it sticks
// to the bottom of the viewport. Used by the campaign wizard + agents page.
// =============================================================
import './ActionBar.scss'

function ActionBar({ title, subtitle, children }) {
  return (
    <footer className="omni-action-bar">
      <div className="omni-action-bar__text" aria-live="polite">
        <strong>{title}</strong>
        {subtitle && <span>{subtitle}</span>}
      </div>
      <div className="omni-action-bar__actions">{children}</div>
    </footer>
  )
}

export default ActionBar
