// =============================================================
// <BodyEditor /> – Figma "Body *": message text with {{1}} variables shown
// in bold blue, "+ Add variable" and the 82/1024 counter under the text.
// A <textarea> can't colour part of its text, so a mirror <div> with the
// same font / padding draws the coloured text behind a transparent textarea
// (decision M-11). Only the caret and selection come from the textarea.
// "+ Add variable" inserts the next {{n}} at the caret (M-12).
// =============================================================
import { useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { nextVariable, splitVariables } from '../templates.utils'

function BodyEditor({ id, value, onChange, maxLength, invalid, describedBy, dir }) {
  const { t } = useTranslation()
  const inputRef = useRef(null)
  const mirrorRef = useRef(null)

  const addVariable = () => {
    const input = inputRef.current
    const token = `{{${nextVariable(value)}}}`
    if (value.length + token.length > maxLength) return
    const start = input?.selectionStart ?? value.length
    const end = input?.selectionEnd ?? value.length
    onChange(value.slice(0, start) + token + value.slice(end))
    // Caret after the new variable once React has rendered the new value
    requestAnimationFrame(() => {
      input?.focus()
      input?.setSelectionRange(start + token.length, start + token.length)
    })
  }

  return (
    <div className={`omni-body-editor ${invalid ? 'is-invalid' : ''}`}>
      <div className="omni-body-editor__area">
        <div ref={mirrorRef} className="omni-body-editor__mirror" aria-hidden="true" dir={dir}>
          {splitVariables(value).map((part, index) =>
            part.variable ? (
              <span key={index} className="omni-body-editor__variable">
                {part.text}
              </span>
            ) : (
              <span key={index}>{part.text}</span>
            ),
          )}
          {/* keeps the last empty line's height */}
          {'​'}
        </div>
        <textarea
          ref={inputRef}
          id={id}
          className="omni-body-editor__input"
          value={value}
          maxLength={maxLength}
          rows={2}
          dir={dir}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          placeholder={t('templates.editor.bodyPlaceholder')}
          onChange={(event) => onChange(event.target.value)}
          onScroll={(event) => {
            if (mirrorRef.current) mirrorRef.current.scrollTop = event.currentTarget.scrollTop
          }}
        />
      </div>
      <div className="omni-body-editor__bar">
        <button type="button" className="omni-body-editor__add" onClick={addVariable}>
          {t('templates.editor.addVariable')}
        </button>
        <span className="omni-body-editor__count" dir="ltr">
          {value.length}/{maxLength}
        </span>
      </div>
    </div>
  )
}

export default BodyEditor
