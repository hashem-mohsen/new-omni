// =============================================================
// <AgentDrawer /> – Figma "Reports — Agent performance (drawer)"
//   500 wide · avatar 44 (navy) · name · "Senior moderator · VIP agent · Last 30 days" · ✕
//   3 KPI tiles (#F7F8FA, radius 10, padding 12 14): Assigned chats · Open now · Completed tasks
//   Accounts handled: rows (radius 9, border, padding 9 12) "WhatsApp · 12 chats · VIP"
//   Open conversations: rows (#F7F8FA) name · "VIP · WhatsApp · 2 min ago" · Open
//   View in Agents
// "Open" → Inbox (decision 13) · "View in Agents" → /agents (decision 14)
// =============================================================
import { useId } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import Drawer from '@/shared/components/Drawer/Drawer'
import Avatar from '@/shared/components/Avatar/Avatar'
import Button from '@/shared/components/Button/Button'
import { useContactText } from '@/features/contacts/useContactText'

const NO_CHANNELS = []

function AgentDrawer({ agent, rangeLabel, onClose }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const titleId = useId()
  const text = useContactText(NO_CHANNELS)
  const platform = (id) => t(`reports.channels.${id}`)

  const subtitle = [t(`reports.roles.${agent.role}`), agent.vip && t('reports.drawer.vipAgent'), rangeLabel].filter(Boolean).join(' · ')

  return (
    <Drawer labelledBy={titleId} width={500} onClose={onClose} className="omni-report-drawer">
      <header className="omni-report-drawer__header">
        <Avatar name={agent.name} size={44} color="navy" />
        <div className="omni-report-drawer__heading">
          <h2 id={titleId}>{agent.name}</h2>
          <p>{subtitle}</p>
        </div>
        <Button variant="ghost" size="sm" icon="x" iconOnly label={t('common.close')} onClick={onClose} />
      </header>

      <div className="omni-report-drawer__body">
        <dl className="omni-report-drawer__kpis">
          {[
            ['assigned', agent.assigned],
            ['open_now', agent.open],
            ['completed', agent.completed],
          ].map(([key, value]) => (
            <div key={key}>
              <dt>{t(`reports.agents.${key}`)}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>

        <section aria-labelledby={`${titleId}-accounts`}>
          <h3 id={`${titleId}-accounts`}>{t('reports.drawer.accounts')}</h3>
          <ul className="omni-report-drawer__list">
            {agent.accounts.map((account) => (
              <li key={account.id} className="omni-report-drawer__account">
                <bdi>{account.name}</bdi>
                <span>{[platform(account.platform), t('reports.drawer.chats', { count: account.chats }), account.vip && t('reports.drawer.vip')].filter(Boolean).join(' · ')}</span>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby={`${titleId}-open`}>
          <h3 id={`${titleId}-open`}>{t('reports.drawer.openConversations')}</h3>
          {agent.conversations.length ? (
            <ul className="omni-report-drawer__list">
              {agent.conversations.map((chat) => (
                <li key={chat.id} className="omni-report-drawer__chat">
                  <span className="omni-report-drawer__chat-text">
                    <bdi>{chat.name}</bdi>
                    <span>{[chat.vip && t('reports.drawer.vip'), platform(chat.platform), text.lastSeen(chat.at)].filter(Boolean).join(' · ')}</span>
                  </span>
                  <Button variant="link" size="sm" onClick={() => navigate('/inbox')} aria-label={t('reports.drawer.openNamed', { name: chat.name })}>
                    {t('reports.drawer.open')}
                  </Button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="omni-report-drawer__empty">{t('reports.drawer.noOpen')}</p>
          )}
        </section>

        <div>
          <Button className="omni-report-drawer__agents" onClick={() => navigate('/agents')}>
            {t('reports.drawer.viewInAgents')}
          </Button>
        </div>
      </div>
    </Drawer>
  )
}

export default AgentDrawer
