// =============================================================
// <ChoiceCard /> – a whole card that is a radio or a checkbox
// -------------------------------------------------------------
// Radio (campaign type) – check badge on the end side when picked:
//   <ChoiceCard type="radio" name="type" checked={…} onChange={…}
//               leading={<Icon name="tag" />} title="Black Friday" />
// Checkbox (accounts, agents) – visible checkbox on the start side:
//   <ChoiceCard type="checkbox" checked={…} onChange={…}
//               title="Nile Orders" description="+20 100 555 0144"
//               trailing={<Pill>In 11.11 Flash Sale</Pill>} />
// onChange receives the boolean (checkbox) / is called on pick (radio).
// indeterminate → "–" box (some of a group selected), checkbox type only.
// The input is real, so Tab / Space / arrow keys work natively.
// =============================================================
import Icon from '@/shared/components/Icon/Icon'
import Checkbox from '@/shared/components/Checkbox/Checkbox'
import './ChoiceCard.scss'

function ChoiceCard({
  type = 'checkbox',
  name,
  value,
  checked,
  indeterminate = false,
  onChange,
  disabled = false,
  leading,
  title,
  description,
  trailing,
  className = '',
}) {
  const classes = ['omni-choice', `omni-choice--${type}`, checked && 'is-checked', disabled && 'is-disabled', className]
    .filter(Boolean)
    .join(' ')

  return (
    <label className={classes}>
      {type === 'checkbox' ? (
        <Checkbox checked={checked} indeterminate={indeterminate} onChange={onChange} disabled={disabled} />
      ) : (
        <input
          type="radio"
          className="omni-choice__radio"
          name={name}
          value={value}
          checked={checked}
          disabled={disabled}
          onChange={() => onChange(true)}
        />
      )}

      {leading && <span className="omni-choice__leading">{leading}</span>}

      <span className="omni-choice__text">
        <bdi className="omni-choice__title">{title}</bdi>
        {description && <bdi className="omni-choice__description">{description}</bdi>}
      </span>

      {trailing && <span className="omni-choice__trailing">{trailing}</span>}

      {type === 'radio' && checked && (
        <span className="omni-choice__badge" aria-hidden="true">
          <Icon name="check" size={10} />
        </span>
      )}
    </label>
  )
}

export default ChoiceCard
