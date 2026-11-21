// =============================================================
// <Stepper /> – numbered steps joined by lines
//   <Stepper
//     label="Create campaign steps"
//     steps={['Details', 'Accounts', 'Agents', 'Review']}
//     current={1}                       // 0-based
//     onStepClick={(index) => …}        // optional: lets users jump back to done steps
//   />
// done → filled circle with ✓, current → filled with number, next → grey outline.
// =============================================================
import Icon from '@/shared/components/Icon/Icon'
import './Stepper.scss'

function Stepper({ label, steps, current, onStepClick, className = '' }) {
  return (
    <ol className={`omni-stepper ${className}`} aria-label={label}>
      {steps.map((step, index) => {
        const state = index < current ? 'done' : index === current ? 'current' : 'next'
        const clickable = onStepClick && state === 'done'
        const content = (
          <>
            <span className="omni-stepper__circle" aria-hidden="true">
              {state === 'done' ? <Icon name="check" size={12} /> : index + 1}
            </span>
            <span className="omni-stepper__label">{step}</span>
          </>
        )

        return (
          <li key={step} className={`omni-stepper__step is-${state}`} aria-current={state === 'current' ? 'step' : undefined}>
            {clickable ? (
              <button type="button" className="omni-stepper__target" onClick={() => onStepClick(index)}>
                {content}
              </button>
            ) : (
              <span className="omni-stepper__target">{content}</span>
            )}
          </li>
        )
      })}
    </ol>
  )
}

export default Stepper
