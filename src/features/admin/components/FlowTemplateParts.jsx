// =============================================================
// Flow templates – table and dialogs
// (Figma "Flow templates (JSON) — Row actions / New template", "Delete template")
//   <TemplateTable rows onEdit onDownload onDelete />
//       Template (icon tile, title, description) · Type · Size · Added ·
//       [Edit] [⋯ Download JSON / Delete template]
//   <TemplateDialog template? onSaved onClose />
//       new: name * | type * · description · flow JSON * (paste / upload –
//       FlowJsonField) · Save template
//       edit (`template` given): the same fields filled in – saving waits for
//       the update endpoint (GAP-FT02)
//   <DeleteTemplateDialog template onDeleted onClose />
// =============================================================
import { useId, useState } from 'react'
import { useTranslation } from 'react-i18next'
import Button from '@/shared/components/Button/Button'
import DataTable from '@/shared/components/DataTable/DataTable'
import FormField, { FieldError, TextInput } from '@/shared/components/FormField/FormField'
import Icon from '@/shared/components/Icon/Icon'
import Menu from '@/shared/components/Menu/Menu'
import Modal from '@/shared/components/Modal/Modal'
import Select from '@/shared/components/Select/Select'
import { useFormat } from '@/shared/hooks/useFormat'
import { requestErrorKey } from '@/features/auth/auth.errors'
import { addFlowTemplate, deleteFlowTemplate } from '../admin.api'
import { TEMPLATE_TYPES, TYPE_ICONS, checkFlowJson, stepCount } from '../flowTemplates.utils'
import FlowJsonField from './FlowJsonField'

function useErrorText() {
  const { t } = useTranslation()
  return (problem) => {
    const { key, message } = requestErrorKey(problem)
    return key ? t(`auth.errors.${key}`) : message
  }
}

export function TemplateType({ source }) {
  const { t } = useTranslation()
  return (
    <span className={`omni-admin-template-type omni-admin-template-type--${source === 'webhook_automation' ? 'webhook' : 'chatbot'}`}>
      {t(`admin.flowTemplates.types.${source}`, { defaultValue: source })}
    </span>
  )
}

function TemplateIcon({ source }) {
  return (
    <span className="omni-admin-template__icon" aria-hidden="true">
      <Icon name={TYPE_ICONS[source] ?? 'automation'} size={15} />
    </span>
  )
}

export function TemplateTable({ rows, onEdit, onDownload, onDelete }) {
  const { t } = useTranslation()
  const { date } = useFormat()

  const columns = [
    {
      key: 'template',
      header: t('admin.flowTemplates.columns.template'),
      rowHeader: true,
      width: '44%',
      render: (template) => (
        <span className="omni-admin-template">
          <TemplateIcon source={template.source} />
          <span className="omni-admin-list__text">
            <bdi className="omni-admin-list__title">{template.title}</bdi>
            {template.description && <bdi className="omni-admin-list__detail">{template.description}</bdi>}
          </span>
        </span>
      ),
    },
    { key: 'type', header: t('admin.flowTemplates.columns.type'), render: (template) => <TemplateType source={template.source} /> },
    { key: 'size', header: t('admin.flowTemplates.columns.size'), render: (template) => t('admin.flowTemplates.steps', { count: stepCount(template.flow) }) },
    { key: 'added', header: t('admin.flowTemplates.columns.added'), render: (template) => (template.createdAt ? date(template.createdAt) : '—') },
    {
      key: 'actions',
      header: <span className="visually-hidden">{t('admin.flowTemplates.columns.actions')}</span>,
      align: 'end',
      width: 120,
      render: (template) => (
        <span className="omni-admin-company__actions">
          <Button size="sm" onClick={() => onEdit(template)}>
            {t('admin.flowTemplates.actions.edit')}
          </Button>
          <Menu
            label={t('admin.flowTemplates.actions.more', { name: template.title })}
            size="lg"
            placement="auto"
            floating
            items={[
              { id: 'download', label: t('admin.flowTemplates.actions.download'), icon: 'download', onSelect: () => onDownload(template) },
              { id: 'delete', label: t('admin.flowTemplates.actions.delete'), icon: 'trash', danger: true, divider: true, onSelect: () => onDelete(template) },
            ]}
          />
        </span>
      ),
    },
  ]

  return <DataTable label={t('admin.flowTemplates.title')} columns={columns} rows={rows} rowKey={(template) => template.id} minWidth={820} className="omni-admin-companies__table" />
}

export function TemplateDialog({ template, onSaved, onClose }) {
  const { t } = useTranslation()
  const errorText = useErrorText()
  const typeId = useId()
  const editing = Boolean(template)
  const [values, setValues] = useState(() =>
    editing
      ? { title: template.title, description: template.description, source: template.source, json: JSON.stringify(template.flow, null, 2) }
      : { title: '', description: '', source: TEMPLATE_TYPES[0], json: '' },
  )
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const check = checkFlowJson(values.json)
  // Editing can't be saved until there is an update endpoint (GAP-FT02)
  const ready = !editing && values.title.trim() !== '' && values.json !== '' && check.ok
  const set = (field) => (value) => setValues((current) => ({ ...current, [field]: value }))

  const create = async () => {
    if (!ready || busy) return
    setBusy(true)
    setError(null)
    try {
      const saved = { title: values.title.trim(), description: values.description.trim(), source: values.source, flow: check.flow }
      await addFlowTemplate(saved)
      onSaved(saved)
    } catch (problem) {
      setError(errorText(problem))
      setBusy(false)
    }
  }

  return (
    <Modal
      size="md"
      variant="plain"
      title={t(editing ? 'admin.flowTemplates.edit.title' : 'admin.flowTemplates.new.title')}
      subtitle={t(editing ? 'admin.flowTemplates.edit.subtitle' : 'admin.flowTemplates.new.subtitle')}
      onClose={onClose}
      onSubmit={create}
      className="omni-admin-dialog omni-admin-template-dialog"
      footer={
        <>
          <Button onClick={onClose}>{t('common.cancel')}</Button>
          <Button type="submit" variant="primary" disabled={!ready || busy} aria-busy={busy || undefined}>
            {t(busy ? 'admin.flowTemplates.new.saving' : 'admin.flowTemplates.new.save')}
          </Button>
        </>
      }
    >
      <div className="omni-admin-template-dialog__row">
        <FormField label={t('admin.flowTemplates.new.name')} required>
          {(id) => (
            <TextInput id={id} placeholder={t('admin.flowTemplates.new.namePlaceholder')} value={values.title} onChange={(event) => set('title')(event.target.value)} />
          )}
        </FormField>
        <div className="omni-field">
          <label className="omni-field__label" htmlFor={typeId}>
            {t('admin.flowTemplates.new.type')}
            <span className="omni-field__required" aria-hidden="true">
              {' '}*
            </span>
          </label>
          <Select
            id={typeId}
            label={t('admin.flowTemplates.new.type')}
            value={values.source}
            options={TEMPLATE_TYPES.map((type) => ({ value: type, label: t(`admin.flowTemplates.types.${type}`) }))}
            onChange={set('source')}
            className="omni-admin-drawer__select"
          />
        </div>
      </div>
      <FormField label={t('admin.flowTemplates.new.description')}>
        {(id) => (
          <TextInput
            id={id}
            placeholder={t('admin.flowTemplates.new.descriptionPlaceholder')}
            value={values.description}
            onChange={(event) => set('description')(event.target.value)}
          />
        )}
      </FormField>
      <FlowJsonField value={values.json} onChange={set('json')} check={check} />
      {editing && <p className="omni-admin-template-dialog__note">{t('admin.flowTemplates.edit.pending')}</p>}
      {error && <FieldError>{error}</FieldError>}
    </Modal>
  )
}

export function DeleteTemplateDialog({ template, onDeleted, onClose }) {
  const { t } = useTranslation()
  const errorText = useErrorText()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  const remove = async () => {
    setBusy(true)
    setError(null)
    try {
      await deleteFlowTemplate({ id: template.id })
      onDeleted(template)
    } catch (problem) {
      setError(errorText(problem))
      setBusy(false)
    }
  }

  return (
    <Modal
      size="sm"
      variant="plain"
      icon="trash"
      title={t('admin.flowTemplates.delete.title', { name: template.title })}
      subtitle={t('admin.flowTemplates.delete.text')}
      onClose={onClose}
      className="omni-admin-dialog omni-admin-dialog--danger omni-admin-plan-dialog"
      initialFocus=".omni-modal__footer button"
      footer={
        <>
          <Button onClick={onClose}>{t('common.cancel')}</Button>
          <Button variant="destructive" loading={busy} onClick={remove}>
            {t('admin.flowTemplates.actions.delete')}
          </Button>
        </>
      }
    >
      {error && <FieldError>{error}</FieldError>}
    </Modal>
  )
}
