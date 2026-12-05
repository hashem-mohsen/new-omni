// =============================================================
// <FlowCanvas /> – Figma "Flow editor (canvas)" / "Chatbot builder" canvas
//   dotted #F5F7FC board (radius 16) with the tree drawn from the data
//   (decision GAP-15 – no drag & drop): nodes one under the other, a question
//   with buttons splits into one branch per button (label pill on the line).
//   Click a node → onSelect({ nodeId }); click an empty branch slot →
//   onSelect({ branchId }) (where the next added step goes).
//   Zoom: − 100% + Fit (bottom start). `overlay` = panel / banner / buttons
//   drawn above the board.
// Node card (Figma 190 × 84): radius 12, padding 10 12, gap 6; letter badge ·
//   CATEGORY · title · sub line; selected = 2px navy; error = 2px red + dot;
//   AI drafts show an "AI" tag.
// =============================================================
import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { NODE_TYPES, hasBranches } from '../automation.utils'
import { useNodeText } from './useNodeText'

const MIN = 0.5
const MAX = 1.5
const STEP = 0.1

function NodeCard({ node, selected, issue, onSelect }) {
  const { t } = useTranslation()
  const text = useNodeText()
  const look = NODE_TYPES[node.type]
  const sub = issue ? t(`automation.editor.errors.${issue}`) : text.sub(node)

  return (
    <button
      type="button"
      className={`omni-flow-node ${selected ? 'is-selected' : ''} ${issue ? 'has-error' : ''}`}
      aria-pressed={selected}
      onClick={() => onSelect({ nodeId: node.id })}
    >
      <span className="omni-flow-node__head">
        <span className={`omni-flow-node__badge omni-flow-node__badge--${look.tone}`} aria-hidden="true">
          {look.letter}
        </span>
        <span className={`omni-flow-node__category omni-flow-node__category--${look.tone}`}>{text.category(node)}</span>
        {node.ai && <span className="omni-ai-badge omni-flow-node__ai">{t('automation.ai.badge')}</span>}
      </span>
      <bdi className="omni-flow-node__title">{text.title(node)}</bdi>
      {sub && (
        <span className={`omni-flow-node__sub ${issue ? 'is-error' : ''}`} dir="auto">
          {sub}
        </span>
      )}
      {issue && <span className="omni-flow-node__dot" aria-hidden="true" />}
    </button>
  )
}

function Branch({ node, selection, issues, onSelect }) {
  const { t } = useTranslation()
  if (!node) return null

  return (
    <div className="omni-flow-tree">
      <NodeCard node={node} selected={selection?.nodeId === node.id} issue={issues[node.id]} onSelect={onSelect} />
      {hasBranches(node) && node.branches.length > 0 ? (
        <>
          <span className="omni-flow-line" aria-hidden="true" />
          <div className="omni-flow-branches">
            {node.branches.map((item) => (
              <div key={item.id} className="omni-flow-branch">
                <span className="omni-flow-line omni-flow-line--short" aria-hidden="true" />
                <bdi className="omni-flow-branch__label">{item.label}</bdi>
                <span className="omni-flow-line omni-flow-line--arrow" aria-hidden="true" />
                {item.next ? (
                  <Branch node={item.next} selection={selection} issues={issues} onSelect={onSelect} />
                ) : (
                  <button
                    type="button"
                    className={`omni-flow-slot ${selection?.branchId === item.id ? 'is-selected' : ''}`}
                    aria-pressed={selection?.branchId === item.id}
                    aria-label={t('automation.editor.addUnder', { label: item.label })}
                    onClick={() => onSelect({ branchId: item.id })}
                  >
                    +
                  </button>
                )}
              </div>
            ))}
          </div>
        </>
      ) : (
        node.next && (
          <>
            <span className="omni-flow-line omni-flow-line--arrow" aria-hidden="true" />
            <Branch node={node.next} selection={selection} issues={issues} onSelect={onSelect} />
          </>
        )
      )}
    </div>
  )
}

function FlowCanvas({ tree, selection, issues, onSelect, overlay, reserveEnd = false, className = '' }) {
  const { t } = useTranslation()
  const viewportRef = useRef(null)
  const contentRef = useRef(null)
  const [zoom, setZoom] = useState(1)

  const clamp = (value) => Math.round(Math.min(MAX, Math.max(MIN, value)) * 100) / 100
  const fit = () => {
    const viewport = viewportRef.current
    const content = contentRef.current
    if (!viewport || !content) return
    // offsetWidth/Height ignore the CSS transform → the natural size
    setZoom(clamp(Math.min(1, (viewport.clientWidth - 32) / content.offsetWidth, (viewport.clientHeight - 80) / content.offsetHeight)))
  }

  return (
    <section className={`omni-flow-canvas ${className}`} aria-label={t('automation.editor.canvas')}>
      <div className="omni-flow-canvas__viewport" ref={viewportRef}>
        <div className={`omni-flow-canvas__content ${reserveEnd ? 'has-panel' : ''}`} ref={contentRef} style={{ transform: `scale(${zoom})` }}>
          <Branch node={tree} selection={selection} issues={issues} onSelect={onSelect} />
        </div>
      </div>

      <div className="omni-flow-zoom" role="group" aria-label={t('automation.editor.zoom')}>
        <button type="button" aria-label={t('automation.editor.zoomOut')} disabled={zoom <= MIN} onClick={() => setZoom((value) => clamp(value - STEP))}>
          −
        </button>
        <span aria-live="polite">{Math.round(zoom * 100)}%</span>
        <button type="button" aria-label={t('automation.editor.zoomIn')} disabled={zoom >= MAX} onClick={() => setZoom((value) => clamp(value + STEP))}>
          +
        </button>
        <button type="button" className="omni-flow-zoom__fit" onClick={fit}>
          {t('automation.editor.fit')}
        </button>
      </div>

      {overlay}
    </section>
  )
}

export default FlowCanvas
