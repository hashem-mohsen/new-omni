// =============================================================
// Plan cards (Figma "Plans — Default" / "— Plan actions")
//   <PlanCard plan={values} onEdit={…} onDelete={…} />
//     card: radius 16, border 1px, padding 24, gap 20
//     Trial [tag]                                            ⋯ (Edit / Delete)
//     description
//     price box (navy/50, radius 12, padding 16, gap 4): SAR 499 SAR 700 / for 365 days
//     CORE · QR ADD-ON · INSTAGRAM ADD-ON · TELEGRAM ADD-ON – ✓ on / 🔒 off,
//     limits as a count badge (navy/100, radius 6, padding 2 8)
//     [✎ Edit plan] (40px, full width, at the bottom)
//   <PlanTag trial />  <PlanPrice plan={values} />  – also used by the editor preview
//   <PlanCardSkeleton />  loading placeholder
// `plan` = form values (plans.utils.js fromApi).
// =============================================================
import { useTranslation } from 'react-i18next'
import Button from '@/shared/components/Button/Button'
import Icon from '@/shared/components/Icon/Icon'
import Menu from '@/shared/components/Menu/Menu'
import Panel from '@/shared/components/Panel/Panel'
import { useFormat } from '@/shared/hooks/useFormat'
import { formatPrice, planFeatures } from '../plans.utils'

export function PlanTag({ trial }) {
  const { t } = useTranslation()
  return <span className={`omni-admin-plan-tag ${trial ? 'omni-admin-plan-tag--trial' : ''}`}>{t(trial ? 'admin.plans.trial' : 'admin.plans.paid')}</span>
}

export function PlanPrice({ plan }) {
  const { t } = useTranslation()
  const { locale } = useFormat()
  const days = Number(plan.duration) || 0
  const strike = !plan.isTrial && plan.priceStrike.trim() !== '' && Number(plan.priceStrike) > 0

  return (
    <div className="omni-admin-plan-price">
      <p className="omni-admin-plan-price__row">
        <span className="omni-admin-plan-price__value">{formatPrice(plan.isTrial ? 0 : plan.price, locale)}</span>
        {strike && <s className="omni-admin-plan-price__strike">{formatPrice(plan.priceStrike, locale)}</s>}
      </p>
      <p className="omni-admin-plan-price__days">{t('admin.plans.forDays', { count: days })}</p>
    </div>
  )
}

// ✓ / 🔒 line – the label is enough for screen readers, "(not included)" is added when off
export function PlanFeature({ id, on, count }) {
  const { t } = useTranslation()
  const { number } = useFormat()
  return (
    <li className={`omni-admin-plan-feature ${on ? '' : 'is-off'}`}>
      <Icon name={on ? 'check' : 'lock'} size={on ? 16 : 14} className="omni-admin-plan-feature__icon" />
      <span className="omni-admin-plan-feature__label">
        {t(`admin.plans.features.${id}`)}
        {!on && <span className="visually-hidden"> ({t('admin.plans.notIncluded')})</span>}
      </span>
      {on && count !== null && count !== undefined && count !== '' && (
        <span className="omni-admin-plan-feature__count">{number(Number(count))}</span>
      )}
    </li>
  )
}

function PlanCard({ plan, onEdit, onDelete }) {
  const { t } = useTranslation()

  return (
    <Panel as="article" className="omni-admin-card omni-admin-plan" aria-label={plan.title}>
      <header className="omni-admin-plan__header">
        <h2 className="omni-admin-plan__title">
          <bdi>{plan.title}</bdi>
        </h2>
        <PlanTag trial={plan.isTrial} />
        <Menu
          label={t('admin.plans.actions', { name: plan.title })}
          className="omni-admin-plan__menu"
          items={[
            { id: 'edit', label: t('admin.plans.edit'), icon: 'pencil', onSelect: onEdit },
            { id: 'delete', label: t('admin.plans.delete.action'), icon: 'trash', danger: true, divider: true, onSelect: onDelete },
          ]}
        />
      </header>

      {plan.description && <p className="omni-admin-plan__description">{plan.description}</p>}

      <PlanPrice plan={plan} />

      <div className="omni-admin-plan__sections">
        {planFeatures(plan).map((section) => (
          <section key={section.id} className="omni-admin-plan__section">
            <h3 className="omni-admin-plan__section-title">{t(`admin.plans.sections.${section.id}`)}</h3>
            <ul className="omni-admin-plan__features">
              {section.items.map((item) => (
                <PlanFeature key={item.id} {...item} />
              ))}
            </ul>
          </section>
        ))}
      </div>

      <Button size="lg" icon="pencil" className="omni-admin-plan__edit" onClick={onEdit}>
        {t('admin.plans.edit')}
      </Button>
    </Panel>
  )
}

export function PlanCardSkeleton() {
  return (
    <Panel as="div" className="omni-admin-card omni-admin-plan" aria-hidden="true">
      <span className="omni-admin-bone omni-admin-bone--label" />
      <span className="omni-admin-bone omni-admin-bone--caption" />
      <span className="omni-admin-bone omni-admin-plan__bone-price" />
      <span className="omni-admin-skeleton__lines">
        {Array.from({ length: 9 }, (_, i) => (
          <span key={i} className="omni-admin-bone omni-admin-bone--line" style={{ width: `${55 + ((i * 17) % 35)}%` }} />
        ))}
      </span>
    </Panel>
  )
}

export default PlanCard
