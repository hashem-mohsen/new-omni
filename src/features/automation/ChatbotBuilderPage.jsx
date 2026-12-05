// =============================================================
// <ChatbotBuilderPage /> – Figma "Chatbots — Chatbot builder"
//   /automation/chatbots/new (blank, or a template / AI draft from router state)
//   /automation/chatbots/:id
//   <TopBar /> name · description | status · Save draft · Publish (changes)
//   canvas (816 × 801, dotted, "+ Add block" top start) | Test conversation (300)
// "+ Add block" → menu Message · Question · Team (GAP-20); clicking a block
// opens its settings in place of the test conversation (✕ goes back).
// Same checks as the flow editor (GAP-22).
// =============================================================
import { useTranslation } from 'react-i18next'
import Menu from '@/shared/components/Menu/Menu'
import { CHATBOT_BLOCKS, newNode } from './automation.utils'
import FlowCanvas from './components/FlowCanvas'
import NodePanel from './components/NodePanel'
import ChatPreview from './components/ChatPreview'
import { CanvasBanner, EditorFrame, EditorTopBar } from './components/EditorParts'
import { useTreeEditor } from './components/useTreeEditor'
import './Automation.scss'

function ChatbotBuilder({ initial, wasActive }) {
  const { t } = useTranslation()
  const editor = useTreeEditor('chatbots', initial)
  const { draft, selected, selection, select, issueOf } = editor

  return (
    <div className="omni-automation omni-automation--editor">
      <EditorTopBar kind="chatbots" editor={editor} wasActive={wasActive} />

      <div className="omni-bot-builder">
        <FlowCanvas
          tree={draft.tree}
          selection={selection}
          issues={issueOf}
          onSelect={select}
          overlay={
            <>
              <Menu
                className="omni-bot-builder__add"
                align="start"
                label={t('automation.chatbots.addBlock')}
                trigger={<span className="omni-bot-builder__add-label">+ {t('automation.chatbots.addBlock')}</span>}
                items={CHATBOT_BLOCKS.map((type) => ({ id: type, label: t(`automation.nodes.defaults.${type}`), onSelect: () => editor.addNode(type) }))}
              />
              <CanvasBanner editor={editor} />
            </>
          }
        />

        {selected ? (
          <NodePanel
            key={selected.id}
            className="omni-node-panel--side"
            node={selected}
            kind="chatbots"
            issue={issueOf[selected.id]}
            onChange={(changes) => editor.changeNode(selected.id, changes)}
            onDelete={() => editor.deleteNode(selected.id)}
            onClose={() => select(null)}
          />
        ) : (
          <ChatPreview tree={draft.tree} />
        )}
      </div>
    </div>
  )
}

function ChatbotBuilderPage() {
  const { t } = useTranslation()

  const blank = ({ numbers }) => ({
    name: t('automation.chatbots.untitled'),
    description: '',
    channel: 'whatsapp',
    status: 'draft',
    tree: newNode('trigger', { trigger: 'keyword', text: `${t('automation.channels.whatsapp')} · ${numbers[0]?.name ?? ''}`, sample: t('automation.preview.hi') }),
  })

  return (
    <EditorFrame kind="chatbots" blank={blank}>
      {({ initial, key, wasActive }) => <ChatbotBuilder key={key} initial={initial} wasActive={wasActive} />}
    </EditorFrame>
  )
}

export default ChatbotBuilderPage
