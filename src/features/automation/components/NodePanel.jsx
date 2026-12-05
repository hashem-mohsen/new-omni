// =============================================================
// <NodePanel /> – settings of the selected canvas node
// Figma (decision GAP-16):
//   "Ask a question": Question · Answer type · Buttons (hint: each button
//     creates a branch) · Save answer as · If no answer after
//   "Google Sheets · Add a row": Connected account · Spreadsheet (required,
//     "Required — pick the sheet to add rows to.") · Columns (after a sheet)
// Other types (no Figma): Step name + Details in the same style.
// Panel: 290 wide, radius 14, padding 16, gap 12, white, shadow; ✕ closes.
// "Delete step" at the bottom (not for the trigger) – GAP-17.
// Render with key={node.id} so the Buttons text resets per node.
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Button from '@/shared/components/Button/Button'
import Select from '@/shared/components/Select/Select'
import FormField, { TextArea, TextInput } from '@/shared/components/FormField/FormField'
import { useAutomation } from '../automationStore'
import { ANSWER_TYPES, TIMEOUTS, TRIGGERS, parseButtons, syncBranches } from '../automation.utils'
import { useNodeText } from './useNodeText'

function NodePanel({ node, kind, issue, onChange, onDelete, onClose, className = '' }) {
  const { t } = useTranslation()
  const { fields, sheetsAccounts, spreadsheets } = useAutomation()
  const text = useNodeText()
  const [buttonsText, setButtonsText] = useState(() => (node.buttons ?? []).join(' · '))

  const panelTitle = node.type === 'trigger' ? t('automation.panel.titles.trigger') : t(`automation.panel.titles.${node.type}`)

  const changeButtons = (value) => {
    setButtonsText(value)
    onChange((current) => syncBranches(current, parseButtons(value)))
  }

  const changeAnswerType = (answerType) => {
    onChange((current) => (answerType === 'buttons' ? syncBranches({ ...current, answerType }, parseButtons(buttonsText)) : { ...current, answerType }))
  }

  const field = (label, control, options = {}) => (
    <FormField label={label} hint={options.hint} error={options.error}>
      {control}
    </FormField>
  )

  const nameField = field(t('automation.panel.stepName'), (id) => (
    <TextInput id={id} dir="auto" value={node.title} placeholder={text.title({ ...node, title: '' })} onChange={(event) => onChange({ title: event.target.value })} />
  ))

  return (
    <aside className={`omni-node-panel ${className}`} aria-label={panelTitle}>
      <header className="omni-node-panel__header">
        <h2>{panelTitle}</h2>
        <Button variant="ghost" size="sm" icon="x" iconOnly label={t('common.close')} onClick={onClose} />
      </header>

      {node.type === 'trigger' && (
        <>
          {kind === 'flows' &&
            field(t('automation.panel.trigger'), (id) => (
              <Select
                id={id}
                label={t('automation.panel.trigger')}
                value={node.trigger}
                onChange={(trigger) => onChange({ trigger, title: '' })}
                menuSize="lg"
                options={TRIGGERS.map((key) => ({ value: key, label: t(`automation.triggers.${key}`) }))}
              />
            ))}
          {kind === 'chatbots' && nameField}
          {field(t('automation.panel.details'), (id) => (
            <TextInput id={id} dir="auto" value={node.text} onChange={(event) => onChange({ text: event.target.value })} />
          ))}
        </>
      )}

      {node.type === 'question' && (
        <>
          {field(
            t('automation.panel.question'),
            (id, describedBy) => <TextInput id={id} aria-describedby={describedBy} dir="auto" value={node.text} onChange={(event) => onChange({ text: event.target.value })} />,
            { error: issue === 'question' ? t('automation.editor.errors.question') : undefined },
          )}
          {field(t('automation.panel.answerType'), (id) => (
            <Select
              id={id}
              label={t('automation.panel.answerType')}
              value={node.answerType}
              onChange={changeAnswerType}
              menuSize="lg"
              options={ANSWER_TYPES.map((key) => ({ value: key, label: t(`automation.panel.answerTypes.${key}`) }))}
            />
          ))}
          {node.answerType === 'buttons' &&
            field(
              t('automation.panel.buttons'),
              (id, describedBy) => (
                <TextInput id={id} aria-describedby={describedBy} dir="auto" value={buttonsText} placeholder={t('automation.panel.buttonsPlaceholder')} onChange={(event) => changeButtons(event.target.value)} />
              ),
              { hint: t('automation.panel.buttonsHint'), error: issue === 'buttons' ? t('automation.editor.errors.buttons') : undefined },
            )}
          {field(t('automation.panel.saveAs'), (id) => (
            <Select
              id={id}
              label={t('automation.panel.saveAs')}
              value={node.field ?? ''}
              onChange={(value) => onChange({ field: value })}
              menuSize="lg"
              options={[{ value: '', label: t('automation.panel.dontSave'), divider: true }, ...fields.map((item) => ({ value: item.id, label: item.label }))]}
            />
          ))}
          {field(t('automation.panel.noAnswer'), (id) => (
            <Select
              id={id}
              label={t('automation.panel.noAnswer')}
              value={node.timeout ?? 'none'}
              onChange={(timeout) => onChange({ timeout })}
              menuSize="lg"
              options={TIMEOUTS.map((key) => ({ value: key, label: t(`automation.panel.timeouts.${key}`) }))}
            />
          ))}
        </>
      )}

      {node.type === 'sheets' && (
        <>
          {field(t('automation.panel.account'), (id) => (
            <Select
              id={id}
              label={t('automation.panel.account')}
              value={node.account || sheetsAccounts[0]}
              onChange={(account) => onChange({ account })}
              menuSize="lg"
              options={sheetsAccounts.map((item) => ({ value: item, label: item }))}
            />
          ))}
          {field(
            t('automation.panel.spreadsheet'),
            (id) => (
              <Select
                id={id}
                label={t('automation.panel.spreadsheet')}
                placeholder={t('automation.panel.chooseSpreadsheet')}
                value={node.spreadsheet}
                onChange={(spreadsheet) => onChange({ spreadsheet })}
                menuSize="lg"
                className={issue === 'spreadsheet' ? 'has-error' : ''}
                options={spreadsheets.map((item) => ({ value: item, label: item }))}
              />
            ),
            { error: issue === 'spreadsheet' ? t('automation.panel.spreadsheetRequired') : undefined },
          )}
          {field(t('automation.panel.columns'), (id) => (
            <TextInput
              id={id}
              dir="auto"
              value={node.columns}
              disabled={!node.spreadsheet}
              placeholder={t(node.spreadsheet ? 'automation.panel.columnsPlaceholder' : 'automation.panel.columnsAfter')}
              onChange={(event) => onChange({ columns: event.target.value })}
            />
          ))}
        </>
      )}

      {(node.type === 'message' || node.type === 'template') && (
        <>
          {nameField}
          {field(
            t(node.type === 'template' ? 'automation.panel.templateText' : 'automation.panel.message'),
            (id, describedBy) => <TextArea id={id} aria-describedby={describedBy} rows={3} dir="auto" value={node.text} onChange={(event) => onChange({ text: event.target.value })} />,
            { error: issue === 'text' ? t('automation.editor.errors.text') : undefined },
          )}
        </>
      )}

      {['condition', 'wait', 'assign', 'label', 'task', 'email', 'http'].includes(node.type) && (
        <>
          {nameField}
          {field(t('automation.panel.details'), (id) => (
            <TextArea id={id} rows={2} dir="auto" value={node.text} placeholder={t(`automation.panel.detailsHints.${node.type}`)} onChange={(event) => onChange({ text: event.target.value })} />
          ))}
        </>
      )}

      {node.type !== 'trigger' && (
        <button type="button" className="omni-node-panel__delete" onClick={onDelete}>
          {t('automation.panel.deleteStep')}
        </button>
      )}
    </aside>
  )
}

export default NodePanel
