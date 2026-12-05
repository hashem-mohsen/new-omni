// =============================================================
// <ChatPreview /> – Figma "Chatbot builder" › Test conversation
//   header "Test conversation" · Restart | chat (#EFEAE2, radius 14,
//   padding 14 12, gap 8) | "Preview only — no messages are sent to customers."
// Local simulation (decision GAP-21): walks the tree from the trigger –
//   trigger → customer bubble (green) · message / question / team → bot bubble
//   question with buttons → reply buttons; picking one follows its branch.
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Button from '@/shared/components/Button/Button'
import { hasBranches } from '../automation.utils'
import { useNodeText } from './useNodeText'

// The conversation so far + the buttons waiting for an answer
function simulate(tree, choices, text, t) {
  const lines = []
  let buttons = null
  if (!tree) return { lines, buttons }
  lines.push({ id: `${tree.id}-in`, from: 'customer', text: tree.sample || t('automation.preview.hi') })
  let node = tree.next
  let guard = 0
  while (node && guard++ < 100) {
    if (node.type === 'message' || node.type === 'template') {
      if (node.text) lines.push({ id: node.id, from: 'bot', text: node.text })
    } else if (node.type === 'question') {
      lines.push({ id: node.id, from: 'bot', text: node.text || text.title(node) })
      if (!hasBranches(node)) break
      const picked = node.branches.find((item) => item.id === choices[node.id])
      if (!picked) {
        buttons = { nodeId: node.id, items: node.branches }
        break
      }
      lines.push({ id: `${node.id}-${picked.id}`, from: 'customer', text: picked.label })
      node = picked.next
      continue
    } else if (node.type === 'assign') {
      lines.push({ id: node.id, from: 'bot', text: t('automation.preview.handover', { team: text.title(node) }) })
    }
    node = node.next
  }
  return { lines, buttons }
}

function ChatPreview({ tree, className = '' }) {
  const { t } = useTranslation()
  const text = useNodeText()
  const [choices, setChoices] = useState({})
  const { lines, buttons } = simulate(tree, choices, text, t)

  return (
    <aside className={`omni-chat-preview ${className}`} aria-label={t('automation.preview.title')}>
      <header className="omni-chat-preview__header">
        <h2>{t('automation.preview.title')}</h2>
        <Button variant="link" size="sm" onClick={() => setChoices({})}>
          {t('automation.preview.restart')}
        </Button>
      </header>

      <div className="omni-chat-preview__chat" aria-live="polite">
        {lines.map((line) => (
          <p key={line.id} className={`omni-chat-preview__bubble omni-chat-preview__bubble--${line.from}`} dir="auto">
            {line.text}
          </p>
        ))}
        {buttons?.items.map((item) => (
          <button key={item.id} type="button" className="omni-chat-preview__reply" onClick={() => setChoices((current) => ({ ...current, [buttons.nodeId]: item.id }))}>
            <bdi>{item.label}</bdi>
          </button>
        ))}
      </div>

      <p className="omni-chat-preview__note">{t('automation.preview.note')}</p>
    </aside>
  )
}

export default ChatPreview
