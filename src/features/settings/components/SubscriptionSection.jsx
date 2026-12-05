// =============================================================
// <SubscriptionSection /> – Figma "Settings — Subscription"
//   current plan banner (#0A1131, radius 14, padding 22 24): "Current plan" ·
//     "Growth" + Active pill · "Custom pricing · Renewal date…" · View orders & invoices
//   Plans: 3 cards (radius 14, padding 20, gap 12) – the current one: #F5F7FC +
//     1.5px navy border + "• Current" pill + disabled "Current plan" button;
//     the others: "Talk to sales" (opens the form with the matching topic – S-23)
//   grey note: "Limits such as contacts and connected accounts…"
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Button from '@/shared/components/Button/Button'
import Icon from '@/shared/components/Icon/Icon'
import Pill from '@/shared/components/Pill/Pill'
import OrdersDrawer from './OrdersDrawer'

const PLAN_TOPICS = { essentials: 'essentials', enterprise: 'enterprise' }

function SubscriptionSection({ subscription, onTalkToSales }) {
  const { t } = useTranslation()
  const [showOrders, setShowOrders] = useState(false)
  const current = subscription.current

  return (
    <>
      <div className="omni-settings-plan">
        <div className="omni-settings-plan__text">
          <span className="omni-settings-plan__label">{t('settings.subscription.currentPlan')}</span>
          <span className="omni-settings-plan__name">
            {t(`settings.subscription.plans.${current}.name`)}
            <span className="omni-settings-plan__active">{t('settings.subscription.active')}</span>
          </span>
          <span className="omni-settings-plan__meta">{t('settings.subscription.pricing')}</span>
        </div>
        <button type="button" className="omni-settings-plan__orders" onClick={() => setShowOrders(true)}>
          {t('settings.subscription.viewOrders')}
        </button>
      </div>

      <section aria-labelledby="omni-settings-plans">
        <h3 id="omni-settings-plans" className="omni-settings__subtitle">
          {t('settings.subscription.plansTitle')}
        </h3>
        <ul className="omni-settings-plans">
          {subscription.plans.map((plan) => {
            const isCurrent = plan.id === current
            return (
              <li key={plan.id} className={`omni-settings-plans__card ${isCurrent ? 'is-current' : ''}`}>
                <div className="omni-settings-plans__top">
                  <h4>{t(`settings.subscription.plans.${plan.id}.name`)}</h4>
                  {isCurrent && (
                    <Pill tone="indigo" dot size="sm">
                      {t('settings.subscription.current')}
                    </Pill>
                  )}
                </div>
                <p className="omni-settings-plans__price">{t('settings.subscription.custom')}</p>
                <p className="omni-settings-plans__text">{t(`settings.subscription.plans.${plan.id}.text`)}</p>
                <ul className="omni-settings-plans__features">
                  {plan.features.map((feature) => (
                    <li key={feature}>
                      <Icon name="check" size={13} />
                      {t(`settings.subscription.features.${feature}`)}
                    </li>
                  ))}
                </ul>
                {isCurrent ? (
                  <Button className="omni-settings-plans__btn" disabled>
                    {t('settings.subscription.currentButton')}
                  </Button>
                ) : (
                  <Button
                    variant="primary"
                    className="omni-settings-plans__btn"
                    aria-label={t('settings.subscription.talkNamed', { plan: t(`settings.subscription.plans.${plan.id}.name`) })}
                    onClick={() => onTalkToSales(PLAN_TOPICS[plan.id] ?? 'limits')}
                  >
                    {t('settings.subscription.talkToSales')}
                  </Button>
                )}
              </li>
            )
          })}
        </ul>
      </section>

      <p className="omni-settings__note">{t('settings.subscription.note')}</p>

      {showOrders && <OrdersDrawer orders={subscription.orders} plan={t(`settings.subscription.plans.${current}.name`)} onClose={() => setShowOrders(false)} />}
    </>
  )
}

export default SubscriptionSection
