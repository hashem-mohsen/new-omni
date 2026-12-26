// =============================================================
// Website › Pages – parts (Figma "Website · Pages")
//   <LegalPagesCard legal onEdit />      Privacy policy · Terms & conditions
//       (36px icon tile, /slug · date, [✎ Edit])
//   <CustomPagesCard pages onNew onEdit onView onCopy onDelete />
//       "Custom pages" [N pages] · table: Page (cover thumb, title, excerpt) ·
//       URL (🔗 /slug) · Added · [Edit] [⋯ Edit / View on website / Copy link /
//       Delete page] – or the "No custom pages yet" empty state
//   <CoverImageField file existing onChange error />   dashed upload box → chip
//   <DeletePageDialog page onDeleted onClose />
// =============================================================
import { useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import Button from '@/shared/components/Button/Button'
import DataTable from '@/shared/components/DataTable/DataTable'
import { FieldError } from '@/shared/components/FormField/FormField'
import Icon from '@/shared/components/Icon/Icon'
import Menu from '@/shared/components/Menu/Menu'
import Modal from '@/shared/components/Modal/Modal'
import Panel from '@/shared/components/Panel/Panel'
import { useFormat } from '@/shared/hooks/useFormat'
import { requestErrorKey } from '@/features/auth/auth.errors'
import { CardEmpty } from './AdminCard'
import { deletePage } from '../admin.api'
import { useExpiryDate } from '../useExpiryDate'
import { COVER_MAX_SIZE, COVER_TYPES, LEGAL_PAGES, mediaUrl, pageExcerpt } from '../pages.utils'

export function LegalPagesCard({ legal, onEdit }) {
  const { t } = useTranslation()
  const day = useExpiryDate()

  return (
    <Panel className="omni-admin-card omni-admin-pages__card">
      <h2 className="omni-admin-pages__title">{t('admin.pages.legal.title')}</h2>
      <ul className="omni-admin-pages__legal">
        {LEGAL_PAGES.map((item) => {
          const page = legal?.[item.slug]
          return (
            <li key={item.slug} className="omni-admin-pages__legal-row">
              <span className="omni-admin-pages__tile" aria-hidden="true">
                <Icon name={item.icon} size={16} />
              </span>
              <span className="omni-admin-list__text">
                <span className="omni-admin-list__title">{t(`admin.pages.legal.${item.key}`)}</span>
                <span className="omni-admin-list__detail">
                  <bdi dir="ltr">/{item.slug}</bdi>
                  {page?.createdAt && ` · ${t('admin.pages.added', { date: day(page.createdAt) })}`}
                </span>
              </span>
              <Button size="sm" icon="pencil" onClick={() => onEdit(item.slug)}>
                {t('admin.pages.edit')}
              </Button>
            </li>
          )
        })}
      </ul>
    </Panel>
  )
}

function Cover({ image }) {
  const [broken, setBroken] = useState(false)
  return (
    <span className="omni-admin-pages__thumb" aria-hidden="true">
      {image && !broken ? <img src={mediaUrl(image)} alt="" onError={() => setBroken(true)} /> : <Icon name="image" size={15} />}
    </span>
  )
}

export function CustomPagesCard({ pages, onNew, onEdit, onView, onCopy, onDelete }) {
  const { t } = useTranslation()
  const day = useExpiryDate()

  const columns = [
    {
      key: 'page',
      header: t('admin.pages.columns.page'),
      rowHeader: true,
      width: '52%',
      render: (page) => (
        <span className="omni-admin-template">
          <Cover image={page.image} />
          <span className="omni-admin-list__text">
            <bdi className="omni-admin-list__title">{page.title}</bdi>
            <span className="omni-admin-list__detail">{pageExcerpt(page.content)}</span>
          </span>
        </span>
      ),
    },
    {
      key: 'url',
      header: t('admin.pages.columns.url'),
      render: (page) => (
        <span className="omni-admin-log__mobile" dir="ltr">
          <Icon name="link" size={11} />/{page.slug}
        </span>
      ),
    },
    { key: 'added', header: t('admin.pages.columns.added'), render: (page) => (page.createdAt ? day(page.createdAt) : '—') },
    {
      key: 'actions',
      header: <span className="visually-hidden">{t('admin.pages.columns.actions')}</span>,
      align: 'end',
      width: 110,
      render: (page) => (
        <span className="omni-admin-company__actions">
          <Button size="sm" onClick={() => onEdit(page)}>
            {t('admin.pages.edit')}
          </Button>
          <Menu
            label={t('admin.pages.actions.more', { name: page.title })}
            size="lg"
            placement="auto"
            floating
            items={[
              { id: 'edit', label: t('admin.pages.edit'), icon: 'pencil', onSelect: () => onEdit(page) },
              { id: 'view', label: t('admin.pages.actions.view'), icon: 'external-link', onSelect: () => onView(page) },
              { id: 'copy', label: t('admin.pages.actions.copy'), icon: 'copy', onSelect: () => onCopy(page) },
              { id: 'delete', label: t('admin.pages.actions.delete'), icon: 'trash', danger: true, divider: true, onSelect: () => onDelete(page) },
            ]}
          />
        </span>
      ),
    },
  ]

  return (
    <Panel className="omni-admin-card omni-admin-pages__card">
      <header className="omni-admin-pages__header">
        <h2 className="omni-admin-pages__title">{t('admin.pages.custom.title')}</h2>
        {pages.length > 0 && <span className="omni-admin-flow__chip">{t('admin.pages.custom.count', { count: pages.length })}</span>}
      </header>
      {pages.length === 0 ? (
        <CardEmpty large icon="file-text" title={t('admin.pages.custom.empty.title')} text={t('admin.pages.custom.empty.text')}>
          <Button icon="plus" onClick={onNew}>
            {t('admin.pages.new')}
          </Button>
        </CardEmpty>
      ) : (
        <DataTable label={t('admin.pages.custom.title')} columns={columns} rows={pages} rowKey={(page) => page.id} minWidth={760} className="omni-admin-companies__table" />
      )}
    </Panel>
  )
}

function formatSize(bytes, number) {
  return bytes < 1024 ? `${bytes} B` : `${number(Math.round(bytes / 1024))} KB`
}

// `file` = the new File (or null); `existing` = the saved file name (edit)
export function CoverImageField({ file, existing, onChange, disabled = false }) {
  const { t } = useTranslation()
  const { number } = useFormat()
  const inputRef = useRef(null)
  const [error, setError] = useState(null)
  const [dragging, setDragging] = useState(false)
  const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file])

  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview])

  const pick = (picked) => {
    setError(null)
    if (!picked) return
    if (!COVER_TYPES.includes(picked.type)) return setError(t('admin.pages.cover.type'))
    if (picked.size > COVER_MAX_SIZE) return setError(t('admin.pages.cover.size'))
    onChange(picked)
  }

  const input = (
    <input
      ref={inputRef}
      type="file"
      accept={COVER_TYPES.join(',')}
      className="visually-hidden"
      tabIndex={-1}
      aria-hidden="true"
      onChange={(event) => {
        pick(event.target.files?.[0])
        event.target.value = ''
      }}
    />
  )

  return (
    <div className="omni-field">
      <span className="omni-field__label">{t('admin.pages.cover.label')}</span>
      {input}
      {file || existing ? (
        <div className="omni-admin-pages__cover">
          <span className="omni-admin-pages__thumb omni-admin-pages__thumb--lg" aria-hidden="true">
            {preview ? <img src={preview} alt="" /> : <img src={mediaUrl(existing)} alt="" />}
          </span>
          <span className="omni-admin-list__text">
            <bdi className="omni-admin-list__title">{file ? file.name : existing}</bdi>
            {file && <span className="omni-admin-list__detail">{formatSize(file.size, number)}</span>}
          </span>
          {file && !disabled && (
            <button type="button" className="omni-admin-log__delete" aria-label={t('admin.pages.cover.remove')} onClick={() => onChange(null)}>
              <Icon name="trash" size={16} />
            </button>
          )}
        </div>
      ) : (
        <button
          type="button"
          className={`omni-admin-pages__drop ${dragging ? 'is-dragging' : ''}`}
          disabled={disabled}
          onClick={() => inputRef.current?.click()}
          onDragOver={(event) => {
            event.preventDefault()
            setDragging(true)
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault()
            setDragging(false)
            pick(event.dataTransfer.files?.[0])
          }}
        >
          <Icon name="arrow-up" size={16} />
          <span>
            <strong>{t('admin.pages.cover.click')}</strong> {t('admin.pages.cover.drag')}
          </span>
          <span className="omni-admin-pages__drop-hint">{t('admin.pages.cover.hint')}</span>
        </button>
      )}
      {error && <FieldError>{error}</FieldError>}
    </div>
  )
}

export function DeletePageDialog({ page, onDeleted, onClose }) {
  const { t } = useTranslation()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  const remove = async () => {
    setBusy(true)
    setError(null)
    try {
      await deletePage({ id: page.id })
      onDeleted(page)
    } catch (problem) {
      const { key, message } = requestErrorKey(problem)
      setError(key ? t(`auth.errors.${key}`) : message)
      setBusy(false)
    }
  }

  return (
    <Modal
      size="sm"
      variant="plain"
      icon="trash"
      title={t('admin.pages.delete.title', { name: page.title })}
      subtitle={t('admin.pages.delete.text', { url: `/${page.slug}` })}
      onClose={onClose}
      className="omni-admin-dialog omni-admin-dialog--danger omni-admin-plan-dialog"
      initialFocus=".omni-modal__footer button"
      footer={
        <>
          <Button onClick={onClose}>{t('common.cancel')}</Button>
          <Button variant="destructive" loading={busy} onClick={remove}>
            {t('admin.pages.actions.delete')}
          </Button>
        </>
      }
    >
      {error && <FieldError>{error}</FieldError>}
    </Modal>
  )
}
