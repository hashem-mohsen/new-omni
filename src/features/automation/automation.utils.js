// =============================================================
// Automation – pure helpers (no React)
// -------------------------------------------------------------
// Canvas tree: nested nodes { id, type, title, text, next, branches? }.
// A question with answerType "buttons" continues in its `branches`
// (one per button); every other node continues in `next`.
// =============================================================

// TopBar breadcrumb after "Dashboard": Automation / <items> (decision GAP-33)
export const automationBreadcrumb = (t, items) => [{ label: t('sidebar.nav.automation'), to: '/automation/flows' }, ...items]

export const FLOW_TABS = ['all', 'active', 'paused', 'draft']
export const CHATBOT_TABS = ['all', 'active', 'draft']
export const RULE_TABS = ['all', 'active', 'paused', 'draft']
export const TRIGGERS = ['conversation', 'webhook', 'form']
export const CHANNELS = ['whatsapp', 'instagram', 'messenger', 'telegram']
export const ANSWER_TYPES = ['buttons', 'text', 'number']
export const TIMEOUTS = ['none', 'support10', 'support30', 'end60']

// Status → <Pill> tone
export const STATUS_TONES = { active: 'green', paused: 'amber', draft: 'neutral' }
// Template category → <Pill> tone
export const CATEGORY_TONES = { chatbot: 'green', event: 'indigo' }
export const TEMPLATE_TABS = ['all', 'chatbot', 'event']

// Node look: letter badge + tone + category (automation.nodes.groups.<group>)
export const NODE_TYPES = {
  trigger: { letter: 'T', tone: 'amber', group: 'trigger' },
  message: { letter: 'M', tone: 'navy', group: 'message' },
  template: { letter: 'M', tone: 'navy', group: 'template' },
  question: { letter: '?', tone: 'navy', group: 'question' },
  condition: { letter: 'C', tone: 'blue', group: 'logic' },
  wait: { letter: 'W', tone: 'blue', group: 'logic' },
  assign: { letter: 'A', tone: 'green', group: 'team' },
  label: { letter: 'L', tone: 'green', group: 'team' },
  task: { letter: 'K', tone: 'green', group: 'team' },
  sheets: { letter: 'G', tone: 'amber', group: 'sheets' },
  email: { letter: 'E', tone: 'blue', group: 'integration' },
  http: { letter: 'H', tone: 'blue', group: 'integration' },
}

// Flow editor palette (Figma left column). Trigger items replace the trigger.
export const PALETTE = [
  { group: 'triggers', items: [{ id: 'conversation', type: 'trigger' }, { id: 'webhook', type: 'trigger' }, { id: 'form', type: 'trigger' }] },
  { group: 'messages', items: [{ id: 'message', type: 'message' }, { id: 'question', type: 'question' }, { id: 'template', type: 'template' }] },
  { group: 'logic', items: [{ id: 'condition', type: 'condition' }, { id: 'wait', type: 'wait' }] },
  { group: 'team', items: [{ id: 'assign', type: 'assign' }, { id: 'label', type: 'label' }, { id: 'task', type: 'task' }] },
  { group: 'integrations', items: [{ id: 'sheets', type: 'sheets' }, { id: 'email', type: 'email' }, { id: 'http', type: 'http' }] },
]

// Chatbot builder "+ Add block" (decision GAP-20)
export const CHATBOT_BLOCKS = ['message', 'question', 'assign']

export const findById = (list, id) => list.find((item) => item.id === id) ?? null

export const matchesQuery = (item, query) => item.name.toLowerCase().includes(query.trim().toLowerCase())

// ---------- Tree ----------
export const hasBranches = (node) => node?.type === 'question' && node.answerType === 'buttons' && Array.isArray(node.branches)

// The nodes that follow a node (branches' first nodes, or `next`)
export const childrenOf = (node) => (hasBranches(node) ? node.branches.map((item) => item.next).filter(Boolean) : node?.next ? [node.next] : [])

export function walk(node, visit) {
  if (!node) return
  visit(node)
  childrenOf(node).forEach((child) => walk(child, visit))
}

export function countNodes(tree) {
  let count = 0
  walk(tree, () => (count += 1))
  return count
}

export function findNode(tree, id) {
  let found = null
  walk(tree, (node) => {
    if (node.id === id) found = node
  })
  return found
}

// Replace the node with this id by update(node) (may return the node's `next` to remove it)
export function updateNode(node, id, update) {
  if (!node) return node
  if (node.id === id) return update(node)
  return {
    ...node,
    next: updateNode(node.next, id, update),
    ...(node.branches ? { branches: node.branches.map((item) => ({ ...item, next: updateNode(item.next, id, update) })) } : {}),
  }
}

function updateBranch(node, branchId, update) {
  if (!node) return node
  return {
    ...node,
    next: updateBranch(node.next, branchId, update),
    ...(node.branches
      ? { branches: node.branches.map((item) => (item.id === branchId ? update(item) : { ...item, next: updateBranch(item.next, branchId, update) })) }
      : {}),
  }
}

// Add a node after the selection: { nodeId } → between it and what follows;
// a question with buttons → at the top of its first branch;
// { branchId } → at the top of that branch.
export function insertNode(tree, selection, node) {
  if (selection?.branchId) return updateBranch(tree, selection.branchId, (item) => ({ ...item, next: { ...node, next: item.next } }))
  const target = (selection?.nodeId && findNode(tree, selection.nodeId)) || lastNode(tree)
  if (hasBranches(target)) return updateBranch(tree, target.branches[0].id, (item) => ({ ...item, next: { ...node, next: item.next } }))
  return updateNode(tree, target.id, (current) => ({ ...current, next: { ...node, next: current.next } }))
}

// The end of the main line (follows the first branch)
function lastNode(tree) {
  let node = tree
  while (childrenOf(node).length) node = childrenOf(node)[0]
  return node
}

// Remove a node: what followed it moves up (a question's branches are removed with it)
export const removeNode = (tree, id) => updateNode(tree, id, (node) => (hasBranches(node) ? null : node.next))

// "Sales · Support · Orders" → ['Sales', 'Support', 'Orders']
export const parseButtons = (text) => text.split(/[·,،]/).map((label) => label.trim()).filter(Boolean)

// Buttons changed → one branch per button (kept by position)
export const syncBranches = (node, buttons) => ({
  ...node,
  buttons,
  branches: buttons.map((label, index) => ({ id: node.branches?.[index]?.id ?? crypto.randomUUID(), label, next: node.branches?.[index]?.next ?? null })),
})

export function newNode(type, extra = {}) {
  const node = { id: crypto.randomUUID(), type, title: '', text: '', next: null, ...extra }
  if (type === 'question') return { answerType: 'text', field: '', timeout: 'none', buttons: [], branches: [], ...node }
  if (type === 'sheets') return { account: '', spreadsheet: '', columns: '', ...node }
  return node
}

// Problems that block publishing (decision GAP-18):
//   message / template text · question text · at least one button · Sheets spreadsheet
export function nodeIssue(node) {
  if ((node.type === 'message' || node.type === 'template') && !node.text.trim()) return 'text'
  if (node.type === 'question' && !node.text.trim()) return 'question'
  if (node.type === 'question' && node.answerType === 'buttons' && !node.buttons?.length) return 'buttons'
  if (node.type === 'sheets' && !node.spreadsheet) return 'spreadsheet'
  return null
}

export function treeIssues(tree) {
  const issues = []
  walk(tree, (node) => {
    const kind = nodeIssue(node)
    if (kind) issues.push({ id: node.id, kind, node })
  })
  return issues
}

// Remove the "AI" marks once a draft is saved
export function clearAi(node) {
  if (!node) return node
  const { ai, ...rest } = node
  void ai
  return {
    ...rest,
    next: clearAi(node.next),
    ...(node.branches ? { branches: node.branches.map((item) => ({ ...item, next: clearAi(item.next) })) } : {}),
  }
}

// New ids for every node / branch (duplicates)
export function cloneTree(node) {
  if (!node) return node
  return {
    ...node,
    id: crypto.randomUUID(),
    next: cloneTree(node.next),
    ...(node.branches ? { branches: node.branches.map((item) => ({ ...item, id: crypto.randomUUID(), next: cloneTree(item.next) })) } : {}),
  }
}

// A copy as draft ("… (copy)") – decision GAP-06
export const copyItem = (item, suffix) => ({ ...item, id: undefined, name: `${item.name} ${suffix}`, status: 'draft', ...(item.tree ? { tree: cloneTree(item.tree) } : {}) })

// Template → a straight chain of nodes with the translated step texts
export function templateTree(template, t, triggerText) {
  const nodes = template.steps.map((type, index) => {
    const title = t(`automation.library.items.${template.id}.steps.${index}`)
    if (type === 'trigger') {
      const trigger = template.category === 'chatbot' ? 'conversation' : template.icon === 'google' ? 'form' : 'webhook'
      return newNode('trigger', { trigger, title, text: triggerText, sample: 'Hi' })
    }
    if (type === 'question') return newNode('question', { title, text: title })
    if (type === 'message' || type === 'template') return newNode(type, { title, text: title })
    return newNode(type, { title })
  })
  nodes.reduce((previous, current) => {
    previous.next = current
    return current
  })
  return nodes[0]
}
