// =============================================================
// Call details drawer (Figma "Call logs — Call details (drawer)") – 540 wide
//   status pill · ✕ / avatar · caller · WhatsApp mark + phone · date
//   Open contact · Create task (contacts only – C-06)
//   Duration | Call flow | Number
//   Collected by the voice agent (label · value rows) – "Nothing was collected"
//   for missed / failed calls (C-07)
//   Call steps (text · time into the call)
// =============================================================
import { useId } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import Drawer from '@/shared/components/Drawer/Drawer'
import Button from '@/shared/components/Button/Button'
import Pill from '@/shared/components/Pill/Pill'
import PlatformMark from '@/shared/components/PlatformMark/PlatformMark'
import { formatPhone } from '@/features/contacts/contacts.utils'
import { CallerAvatar } from './CallLogTable'
import { LOG_TONES, findById, formatDuration } from '../calls.utils'

function CallDrawer({ log, flows, numbers, text, onClose, onCreateTask }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const titleId = useId()

  const facts = [
    { id: 'duration', value: formatDuration(log.duration), ltr: true },
    { id: 'flow', value: findById(flows, log.flowId)?.name ?? '—' },
    { id: 'number', value: findById(numbers, log.numberId)?.name ?? '—' },
  ]

  return (
    <Drawer labelledBy={titleId} onClose={onClose} className="omni-call-drawer">
      <header className="omni-call-drawer__header">
        <Pill tone={LOG_TONES[log.status]} size="sm" dot>
          {t(`calls.logs.status.${log.status}`)}
        </Pill>
        <Button variant="ghost" size="sm" icon="x" iconOnly label={t('common.close')} onClick={onClose} />
      </header>

      <div className="omni-call-drawer__caller">
        <CallerAvatar name={log.caller} size={40} />
        <span className="omni-call-drawer__identity">
          <h2 id={titleId}>
            <bdi>{log.caller ?? t('calls.logs.unknownCaller')}</bdi>
          </h2>
          <span className="omni-call-drawer__meta">
            <PlatformMark platform="whatsapp" variant="social" size={14} />
            <bdi dir="ltr">{formatPhone(log.phone)}</bdi> · {text.dayTime(log.at)}
          </span>
        </span>
      </div>

      {log.contactId && (
        <div className="omni-call-drawer__actions">
          <Button variant="primary" onClick={() => navigate(`/contacts?contact=${log.contactId}`)}>
            {t('calls.logs.actions.openContact')}
          </Button>
          <Button onClick={() => onCreateTask(log)}>{t('calls.logs.actions.createTask')}</Button>
        </div>
      )}

      <div className="omni-call-drawer__body">
        <dl className="omni-call-facts">
          {facts.map((fact) => (
            <div key={fact.id}>
              <dt>{t(`calls.logs.drawer.${fact.id}`)}</dt>
              <dd dir={fact.ltr ? 'ltr' : undefined}>
                <bdi>{fact.value}</bdi>
              </dd>
            </div>
          ))}
        </dl>

        <section className="omni-call-section">
          <h3>{t('calls.logs.drawer.collected')}</h3>
          {log.collected.length ? (
            <dl className="omni-call-collected">
              {log.collected.map((item) => (
                <div key={item.label}>
                  <dt>{item.label}</dt>
                  <dd dir="auto">{item.value}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="omni-call-section__empty">{t('calls.logs.drawer.nothingCollected')}</p>
          )}
        </section>

        <section className="omni-call-section">
          <h3>{t('calls.logs.drawer.steps')}</h3>
          <ol className="omni-call-steps">
            {log.steps.map((step) => (
              <li key={step.id}>
                <span dir="auto">{step.text}</span>
                <span dir="ltr">{formatDuration(step.at)}</span>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </Drawer>
  )
}

export default CallDrawer
