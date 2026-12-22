// =============================================================
// <FlowJsonField value onChange check error /> – "Flow data (JSON) *"
// (Figma "Flow templates (JSON) — New template — Empty / JSON valid /
// Invalid JSON")
//   empty:  dropzone (navy/50, 200px, radius 10): </> · "Paste the flow JSON here"
//           · "or upload a .json file" + hint under it. Paste (Ctrl+V while it
//           has focus), click "Paste…" to type, drop or pick a file.
//   filled: [↑ Upload .json | Replace file] on the label row · file chip
//           (name · size) when it came from a file · code box with line
//           numbers (red border + red line when invalid) · status line:
//           "✓ Valid JSON · 5 steps detected" | "⚠ Invalid JSON. Missing comma
//           at the end of line 7."
// `check` = checkFlowJson(value) from flowTemplates.utils.
// =============================================================
import { useId, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import Icon from '@/shared/components/Icon/Icon'
import { useFormat } from '@/shared/hooks/useFormat'

const LINE_HEIGHT = 18
const PADDING = 10
const MAX_FILE_SIZE = 1024 * 1024

function formatSize(bytes, number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${number(Math.round((bytes / 1024) * 10) / 10)} KB`
  return `${number(Math.round((bytes / (1024 * 1024)) * 10) / 10)} MB`
}

function FlowJsonField({ value, onChange, check }) {
  const { t } = useTranslation()
  const { number } = useFormat()
  const labelId = useId()
  const statusId = useId()
  const fileRef = useRef(null)
  const editorRef = useRef(null)
  const [file, setFile] = useState(null)
  const [fileError, setFileError] = useState(null)
  const [scrollTop, setScrollTop] = useState(0)
  const [dragging, setDragging] = useState(false)
  // "Paste the flow JSON here" opens the editor before anything is typed
  const [editing, setEditing] = useState(false)

  const filled = editing || value !== ''
  const lines = value.split('\n').length
  const invalid = value !== '' && !check.ok
  const errorLine = invalid ? check.line : null

  const readFile = async (picked) => {
    setFileError(null)
    if (!picked) return
    if (picked.size > MAX_FILE_SIZE) {
      setFileError(t('admin.flowTemplates.json.tooBig'))
      return
    }
    const text = await picked.text()
    setFile({ name: picked.name, size: picked.size })
    onChange(text)
  }

  const typeIn = (text) => {
    setFile(null)
    onChange(text)
  }

  const startTyping = () => {
    setEditing(true)
    // Show the editor, then focus it
    requestAnimationFrame(() => editorRef.current?.focus())
  }

  const dropProps = {
    onDragOver: (event) => {
      event.preventDefault()
      setDragging(true)
    },
    onDragLeave: () => setDragging(false),
    onDrop: (event) => {
      event.preventDefault()
      setDragging(false)
      readFile(event.dataTransfer.files?.[0])
    },
  }

  const statusText = () => {
    if (value === '') return null
    if (check.ok) return t('admin.flowTemplates.json.valid', { count: check.steps })
    if (check.reason === 'missingComma' && check.line) return t('admin.flowTemplates.json.missingComma', { line: check.line })
    if (check.reason === 'syntax' && check.line) return t('admin.flowTemplates.json.syntaxLine', { line: check.line })
    return t(`admin.flowTemplates.json.${check.reason}`)
  }

  const uploadButton = (
    <button type="button" className="omni-admin-json__upload" onClick={() => fileRef.current?.click()}>
      <Icon name="arrow-up" size={13} />
      {t(file ? 'admin.flowTemplates.json.replace' : 'admin.flowTemplates.json.upload')}
    </button>
  )

  return (
    <div className={`omni-field omni-admin-json ${invalid ? 'has-error' : ''}`}>
      <div className="omni-admin-json__label-row">
        <span className="omni-field__label" id={labelId}>
          {t('admin.flowTemplates.json.label')}
          <span className="omni-field__required" aria-hidden="true">
            {' '}*
          </span>
        </span>
        {filled && uploadButton}
      </div>

      <input
        ref={fileRef}
        type="file"
        accept=".json,application/json"
        className="visually-hidden"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(event) => {
          readFile(event.target.files?.[0])
          event.target.value = ''
        }}
      />

      {!filled ? (
        <>
          <div
            className={`omni-admin-json__drop ${dragging ? 'is-dragging' : ''}`}
            role="group"
            aria-labelledby={labelId}
            tabIndex={0}
            onPaste={(event) => {
              const text = event.clipboardData.getData('text')
              if (!text) return
              event.preventDefault()
              typeIn(text)
            }}
            {...dropProps}
          >
            <span className="omni-admin-json__drop-icon" aria-hidden="true">
              <Icon name="braces" size={16} />
            </span>
            <button type="button" className="omni-admin-json__paste" onClick={startTyping}>
              {t('admin.flowTemplates.json.paste')}
            </button>
            <span className="omni-admin-json__or">
              {t('admin.flowTemplates.json.or')}
              <button type="button" className="omni-admin-json__file-link" onClick={() => fileRef.current?.click()}>
                {t('admin.flowTemplates.json.uploadFile')}
              </button>
            </span>
          </div>
          <p className="omni-field__hint">{t('admin.flowTemplates.json.hint')}</p>
        </>
      ) : (
        <>
          {file && (
            <span className="omni-admin-json__file">
              <Icon name="file-text" size={14} />
              <bdi className="omni-admin-json__file-name">{file.name}</bdi>
              <span className="omni-admin-json__file-size">{formatSize(file.size, number)}</span>
            </span>
          )}
          <div className="omni-admin-json__editor" {...dropProps}>
            <div className="omni-admin-json__gutter" aria-hidden="true">
              <div style={{ transform: `translateY(${-scrollTop}px)` }}>
                {Array.from({ length: lines }, (_, index) => (
                  <span key={index} className={index + 1 === errorLine ? 'is-error' : undefined}>
                    {index + 1}
                  </span>
                ))}
              </div>
            </div>
            {errorLine && (
              <span
                className="omni-admin-json__error-line"
                aria-hidden="true"
                style={{ top: PADDING + (errorLine - 1) * LINE_HEIGHT - scrollTop, height: LINE_HEIGHT }}
              />
            )}
            <textarea
              ref={editorRef}
              className="omni-admin-json__textarea"
              dir="ltr"
              spellCheck={false}
              autoComplete="off"
              aria-labelledby={labelId}
              aria-describedby={statusId}
              aria-invalid={invalid || undefined}
              value={value}
              onChange={(event) => typeIn(event.target.value)}
              onScroll={(event) => setScrollTop(event.currentTarget.scrollTop)}
            />
          </div>
        </>
      )}

      {(statusText() || fileError) && (
        <p id={statusId} className={`omni-admin-json__status ${fileError || invalid ? 'is-error' : 'is-valid'}`} role={invalid || fileError ? 'alert' : 'status'}>
          <Icon name={fileError || invalid ? 'alert-circle' : 'check-circle'} size={13} />
          {fileError ?? statusText()}
        </p>
      )}
    </div>
  )
}

export default FlowJsonField
