// =============================================================
// <RichTextEditor value onChange label placeholder /> – page content (HTML)
// (Figma "Rich text editor": radius 10, border 1px, toolbar navy/50)
//   toolbar: [Paragraph ⌄] (Paragraph / Heading 1–3) · B · I · U · 🔗 link ·
//            🖼 image (by URL) · ▤ HTML (edit the source)
//   body:    contentEditable, placeholder while empty
// No editor library: the browser's editing commands (execCommand) on a
// contentEditable box. Anything put in – loaded content, pasted HTML, the
// HTML view – goes through sanitizeHtml (no scripts / event handlers).
// The selection is kept while the toolbar is used (buttons don't take focus;
// the block menu and dialogs restore it).
// =============================================================
import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import Button from '@/shared/components/Button/Button'
import { TextInput } from '@/shared/components/FormField/FormField'
import Icon from '@/shared/components/Icon/Icon'
import Modal from '@/shared/components/Modal/Modal'
import Select from '@/shared/components/Select/Select'
import { sanitizeHtml } from '../pages.utils'

const BLOCKS = ['p', 'h1', 'h2', 'h3']
const MARKS = [
  { id: 'bold', label: 'B' },
  { id: 'italic', label: 'I' },
  { id: 'underline', label: 'U' },
]

const escapeHtml = (text) => text.replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char])
const isEmptyHtml = (html) => !/<img|<iframe|<video/i.test(html) && !new DOMParser().parseFromString(html || '', 'text/html').body.textContent.trim()
const validUrl = (url) => /^(https?:\/\/|\/|mailto:)/i.test(url.trim())

function UrlDialog({ kind, onInsert, onClose }) {
  const { t } = useTranslation()
  const inputId = useId()
  const [url, setUrl] = useState('')
  const [error, setError] = useState(false)

  const submit = () => {
    if (!validUrl(url)) {
      setError(true)
      return
    }
    onInsert(url.trim())
  }

  return (
    <Modal
      size="sm"
      variant="plain"
      title={t(`admin.pages.editor.${kind}.title`)}
      onClose={onClose}
      onSubmit={submit}
      className="omni-admin-dialog"
      footer={
        <>
          <Button onClick={onClose}>{t('common.cancel')}</Button>
          <Button type="submit" variant="primary">
            {t(`admin.pages.editor.${kind}.insert`)}
          </Button>
        </>
      }
    >
      <div className={`omni-field ${error ? 'has-error' : ''}`}>
        <label className="omni-field__label" htmlFor={inputId}>
          {t('admin.pages.editor.url')}
        </label>
        <TextInput
          id={inputId}
          dir="ltr"
          placeholder={t(`admin.pages.editor.${kind}.placeholder`)}
          aria-invalid={error || undefined}
          value={url}
          onChange={(event) => {
            setUrl(event.target.value)
            setError(false)
          }}
        />
        {error && <p className="omni-field__hint">{t('admin.pages.editor.invalidUrl')}</p>}
      </div>
    </Modal>
  )
}

function RichTextEditor({ value, onChange, label, placeholder }) {
  const { t } = useTranslation()
  const editorRef = useRef(null)
  const rangeRef = useRef(null)
  const valueRef = useRef(value)
  const [source, setSource] = useState(false)
  const [empty, setEmpty] = useState(() => isEmptyHtml(value))
  const [state, setState] = useState({ block: 'p', bold: false, italic: false, underline: false })
  const [dialog, setDialog] = useState(null) // 'link' | 'image'

  useEffect(() => {
    valueRef.current = value
  }, [value])

  // Fill the box on mount and when coming back from the HTML view (never
  // while typing – that would move the caret)
  useEffect(() => {
    if (source || !editorRef.current) return
    editorRef.current.innerHTML = sanitizeHtml(valueRef.current)
    setEmpty(isEmptyHtml(valueRef.current))
  }, [source])

  const inside = (node) => Boolean(node && editorRef.current?.contains(node))

  // Remember the selection and show which marks / block it has
  useEffect(() => {
    const track = () => {
      const selection = document.getSelection()
      if (!selection?.rangeCount || !inside(selection.anchorNode)) return
      rangeRef.current = selection.getRangeAt(0).cloneRange()
      const block = String(document.queryCommandValue('formatBlock') || 'p').toLowerCase()
      setState({
        block: BLOCKS.includes(block) ? block : 'p',
        bold: document.queryCommandState('bold'),
        italic: document.queryCommandState('italic'),
        underline: document.queryCommandState('underline'),
      })
    }
    document.addEventListener('selectionchange', track)
    return () => document.removeEventListener('selectionchange', track)
  }, [])

  const emit = useCallback(() => {
    const html = editorRef.current?.innerHTML ?? ''
    setEmpty(isEmptyHtml(html))
    onChange(html)
  }, [onChange])

  const restore = () => {
    const editor = editorRef.current
    editor?.focus()
    const selection = document.getSelection()
    if (rangeRef.current && selection) {
      selection.removeAllRanges()
      selection.addRange(rangeRef.current)
    }
  }

  const run = (command, argument) => {
    restore()
    document.execCommand(command, false, argument)
    emit()
  }

  const insert = (url) => {
    const kind = dialog
    setDialog(null)
    restore()
    if (kind === 'image') {
      document.execCommand('insertImage', false, url)
    } else if (document.getSelection()?.isCollapsed) {
      document.execCommand('insertHTML', false, `<a href="${escapeHtml(url)}">${escapeHtml(url)}</a>`)
    } else {
      document.execCommand('createLink', false, url)
    }
    // Links open in a new tab on the website
    editorRef.current?.querySelectorAll('a[href]').forEach((link) => {
      link.target = '_blank'
      link.rel = 'noopener noreferrer'
    })
    emit()
  }

  const paste = (event) => {
    event.preventDefault()
    const html = event.clipboardData.getData('text/html')
    const text = event.clipboardData.getData('text/plain')
    document.execCommand('insertHTML', false, html ? sanitizeHtml(html) : escapeHtml(text).replace(/\n/g, '<br>'))
    emit()
  }

  // Toolbar buttons keep the caret in the text
  const keep = (event) => event.preventDefault()

  return (
    <div className="omni-admin-rte">
      <div className="omni-admin-rte__toolbar" role="toolbar" aria-label={t('admin.pages.editor.toolbar')}>
        <Select
          label={t('admin.pages.editor.block')}
          size="sm"
          value={state.block}
          disabled={source}
          options={BLOCKS.map((block) => ({ value: block, label: t(`admin.pages.editor.blocks.${block}`) }))}
          onChange={(block) => run('formatBlock', `<${block}>`)}
          className="omni-admin-rte__block"
        />
        {MARKS.map((mark) => (
          <button
            key={mark.id}
            type="button"
            className={`omni-admin-rte__tool omni-admin-rte__tool--${mark.id}`}
            aria-label={t(`admin.pages.editor.marks.${mark.id}`)}
            title={t(`admin.pages.editor.marks.${mark.id}`)}
            aria-pressed={state[mark.id]}
            disabled={source}
            onMouseDown={keep}
            onClick={() => run(mark.id)}
          >
            {mark.label}
          </button>
        ))}
        <button
          type="button"
          className="omni-admin-rte__tool"
          aria-label={t('admin.pages.editor.link.title')}
          title={t('admin.pages.editor.link.title')}
          disabled={source}
          onMouseDown={keep}
          onClick={() => setDialog('link')}
        >
          <Icon name="link" size={15} />
        </button>
        <button
          type="button"
          className="omni-admin-rte__tool"
          aria-label={t('admin.pages.editor.image.title')}
          title={t('admin.pages.editor.image.title')}
          disabled={source}
          onMouseDown={keep}
          onClick={() => setDialog('image')}
        >
          <Icon name="image" size={15} />
        </button>
        <button
          type="button"
          className="omni-admin-rte__tool"
          aria-label={t('admin.pages.editor.html')}
          title={t('admin.pages.editor.html')}
          aria-pressed={source}
          onClick={() => {
            if (source) onChange(sanitizeHtml(valueRef.current))
            setSource((value) => !value)
          }}
        >
          <Icon name="file-text" size={15} />
        </button>
      </div>

      {source ? (
        <textarea
          className="omni-admin-rte__source"
          dir="ltr"
          spellCheck={false}
          aria-label={t('admin.pages.editor.html')}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      ) : (
        <div
          ref={editorRef}
          className={`omni-admin-rte__body ${empty ? 'is-empty' : ''}`}
          contentEditable
          suppressContentEditableWarning
          role="textbox"
          aria-multiline="true"
          aria-label={label}
          data-placeholder={placeholder}
          onInput={emit}
          onPaste={paste}
        />
      )}

      {dialog && <UrlDialog kind={dialog} onInsert={insert} onClose={() => setDialog(null)} />}
    </div>
  )
}

export default RichTextEditor
