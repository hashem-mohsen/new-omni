// =============================================================
// <FlowEditorPage /> – Figma "Flows — Flow editor (canvas)" · "(validation
//   error)" · "AI draft (review before publishing)"
//   /automation/flows/new (blank, or a template / AI draft from router state)
//   /automation/flows/:id
//   <TopBar /> name · description | status · Save draft · Publish (changes)
//   palette (184 wide): Triggers · Messages · Logic · Team · Integrations –
//     a trigger item replaces the trigger, the others add a step after the
//     selected one (GAP-15)
//   canvas (dotted board) + settings panel of the selected step (top end)
//   + banner: issues (red, Publish disabled) or AI draft note (amber)
// =============================================================
import { useTranslation } from 'react-i18next'
import { PALETTE, newNode } from './automation.utils'
import FlowCanvas from './components/FlowCanvas'
import NodePanel from './components/NodePanel'
import { CanvasBanner, EditorFrame, EditorTopBar } from './components/EditorParts'
import { useTreeEditor } from './components/useTreeEditor'
import './Automation.scss'

function FlowEditor({ initial, wasActive }) {
  const { t } = useTranslation()
  const editor = useTreeEditor('flows', initial)
  const { draft, selected, selection, select, issueOf } = editor

  const pick = (item) => {
    if (item.type === 'trigger') {
      editor.changeNode(draft.tree.id, { trigger: item.id, title: '' })
      select({ nodeId: draft.tree.id })
    } else {
      editor.addNode(item.type)
    }
  }

  return (
    <div className="omni-automation omni-automation--editor">
      <EditorTopBar kind="flows" editor={editor} wasActive={wasActive} />

      <div className="omni-flow-editor">
        <nav className="omni-flow-palette" aria-label={t('automation.palette.label')}>
          {PALETTE.map((section) => (
            <div key={section.group} className="omni-flow-palette__group">
              <h2>{t(`automation.palette.groups.${section.group}`)}</h2>
              {section.items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`omni-flow-palette__item ${item.type === 'trigger' && draft.tree.trigger === item.id ? 'is-current' : ''}`}
                  aria-pressed={item.type === 'trigger' ? draft.tree.trigger === item.id : undefined}
                  onClick={() => pick(item)}
                >
                  <span aria-hidden="true">+</span>
                  {t(`automation.palette.items.${item.id}`)}
                </button>
              ))}
            </div>
          ))}
        </nav>

        <FlowCanvas
          tree={draft.tree}
          selection={selection}
          issues={issueOf}
          onSelect={select}
          reserveEnd={Boolean(selected)}
          overlay={
            <>
              {selected && (
                <NodePanel
                  key={selected.id}
                  className="omni-node-panel--floating"
                  node={selected}
                  kind="flows"
                  issue={issueOf[selected.id]}
                  onChange={(changes) => editor.changeNode(selected.id, changes)}
                  onDelete={() => editor.deleteNode(selected.id)}
                  onClose={() => select(null)}
                />
              )}
              <CanvasBanner editor={editor} />
            </>
          }
        />
      </div>
    </div>
  )
}

function FlowEditorPage() {
  const { t } = useTranslation()

  const blank = ({ numbers }) => ({
    name: t('automation.flows.untitled'),
    description: '',
    channel: 'whatsapp',
    status: 'draft',
    tree: newNode('trigger', { trigger: 'conversation', text: `${t('automation.channels.whatsapp')} · ${numbers[0]?.name ?? ''}` }),
  })

  return <EditorFrame kind="flows" blank={blank}>{({ initial, key, wasActive }) => <FlowEditor key={key} initial={initial} wasActive={wasActive} />}</EditorFrame>
}

export default FlowEditorPage
