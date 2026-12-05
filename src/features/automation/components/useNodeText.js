// =============================================================
// useNodeText – what a canvas node shows (translated)
//   const { title, sub, category } = useNodeText()
//   title(node)    "Welcome message" · "Add row to “Orders”" · default per type
//   sub(node)      "“Hi! Thanks for…”" · "Saved as Order number" · "Buttons: A · B"
//   category(node) "MESSAGE" · "GOOGLE SHEETS" (shown upper-case by CSS)
// =============================================================
import { useCallback, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { useAutomation } from '../automationStore'
import { NODE_TYPES } from '../automation.utils'

export function useNodeText() {
  const { t } = useTranslation()
  const { fields } = useAutomation()

  const title = useCallback(
    (node) => {
      if (node.title) return node.title
      if (node.type === 'trigger') return t(`automation.triggers.${node.trigger}`)
      if (node.type === 'question' && node.text) return node.text
      if (node.type === 'sheets' && node.spreadsheet) return t('automation.nodes.addRowTo', { sheet: node.spreadsheet })
      return t(`automation.nodes.defaults.${node.type}`)
    },
    [t],
  )

  const sub = useCallback(
    (node) => {
      // A template step's text is its title – don't repeat it
      if (node.type === 'message' || node.type === 'template') return node.text && node.text !== node.title ? `“${node.text}”` : ''
      if (node.type === 'question') {
        if (node.field) return t('automation.nodes.savedAs', { field: fields.find((field) => field.id === node.field)?.label ?? node.field })
        if (node.answerType === 'buttons' && node.buttons?.length) return t('automation.nodes.buttons', { list: node.buttons.join(' · ') })
        return ''
      }
      if (node.type === 'sheets') return node.columns
      return node.text
    },
    [t, fields],
  )

  const category = useCallback((node) => t(`automation.nodes.groups.${NODE_TYPES[node.type].group}`), [t])

  return useMemo(() => ({ title, sub, category }), [title, sub, category])
}
