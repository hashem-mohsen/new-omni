// =============================================================
// useTreeEditor – state shared by the Flow editor and the Chatbot builder
//   const editor = useTreeEditor('flows', initialDraft)
//   editor.draft · editor.selection / select · editor.selected (node)
//   editor.issues ([{ id, kind, node }]) · editor.issueOf ({ [nodeId]: kind })
//   editor.changeNode(id, changes | fn) · addNode(type) · deleteNode(id)
//   editor.save(publish)  → Save draft (no checks, becomes a draft) /
//                           Publish (only without issues – GAP-18 / GAP-19)
// After saving: toast + back to the list (same as Calls).
//   editor.guard  → useUnsavedChanges: leaving with changes (or an unsaved AI
//                   draft) asks first – the dialog is in <EditorTopBar />
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { useToast } from '@/shared/components/Toast/toastStore'
import { useUnsavedChanges } from '@/shared/hooks/useUnsavedChanges'
import { useAutomation } from '../automationStore'
import { clearAi, findNode, insertNode, newNode, removeNode, treeIssues, updateNode } from '../automation.utils'

export function useTreeEditor(kind, initial) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const toast = useToast()
  const { saveItem } = useAutomation()
  const [draft, setDraft] = useState(initial)
  // Start on the first step that needs attention (Figma "validation error")
  const [selection, setSelection] = useState(() => {
    const first = treeIssues(initial.tree)[0]
    return first ? { nodeId: first.id } : null
  })
  const [saving, setSaving] = useState(null) // 'draft' | 'publish'

  const issues = treeIssues(draft.tree)
  const issueOf = Object.fromEntries(issues.map((issue) => [issue.id, issue.kind]))
  const selected = selection?.nodeId ? findNode(draft.tree, selection.nodeId) : null
  const guard = useUnsavedChanges((Boolean(initial.ai) || JSON.stringify(draft) !== JSON.stringify(initial)) && !saving)

  const setTree = (update) => setDraft((current) => ({ ...current, tree: update(current.tree) }))

  const changeNode = (id, changes) =>
    setTree((tree) => updateNode(tree, id, (node) => (typeof changes === 'function' ? changes(node) : { ...node, ...changes })))

  const addNode = (type) => {
    const node = newNode(type)
    setTree((tree) => insertNode(tree, selection, node))
    setSelection({ nodeId: node.id })
  }

  const deleteNode = (id) => {
    setTree((tree) => removeNode(tree, id))
    setSelection(null)
  }

  const save = async (publish) => {
    if (publish && issues.length) return
    setSaving(publish ? 'publish' : 'draft')
    try {
      const { ai, ...values } = draft
      void ai
      const saved = await saveItem(kind, {
        ...values,
        name: draft.name.trim() || t(`automation.${kind}.untitled`),
        status: publish ? 'active' : 'draft',
        tree: clearAi(draft.tree),
      })
      toast(t(publish ? 'automation.editor.published' : 'automation.editor.savedDraft', { name: saved.name }))
      guard.allow(() => navigate(`/automation/${kind}`))
    } finally {
      setSaving(null)
    }
  }

  return { draft, selection, select: setSelection, selected, issues, issueOf, changeNode, addNode, deleteNode, save, saving, guard }
}
