// =============================================================
// <Modal /> – dialog on a blurred backdrop
// -------------------------------------------------------------
//   <Modal
//     title="Edit agent details"
//     subtitle="Arwa Mostafa · 9 accounts"
//     icon="plus"                          // optional tinted badge before the title
//     size="sm"                            // sm 440 | md 560 (default)
//     onClose={close}
//     onSubmit={save}                      // optional → the dialog is a <form>
//     initialFocus='[aria-checked="true"]' // optional selector, else first field
//     footer={<Button variant="primary" type="submit">Save changes</Button>}
//   >
//     …fields…
//   </Modal>
// Esc / backdrop / ✕ close it; Tab stays inside; focus returns to the opener;
// the page behind does not scroll while it is open.
// =============================================================
import { useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import { useTranslation } from 'react-i18next'
import Icon from '@/shared/components/Icon/Icon'
import Button from '@/shared/components/Button/Button'
import './Modal.scss'

const FOCUSABLE = 'button:not(:disabled), input:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])'

function Modal({ title, subtitle, icon, size = 'md', onClose, onSubmit, initialFocus, footer, className = '', children }) {
  const { t } = useTranslation()
  const titleId = useId()
  const dialogRef = useRef(null)

  // Latest onClose without re-running the mount effect when the parent re-renders
  const closeRef = useRef(onClose)
  useEffect(() => {
    closeRef.current = onClose
  })

  // On open: focus inside, Esc closes, lock page scroll.
  // On close: restore scroll + focus to whatever opened the dialog.
  useEffect(() => {
    const opener = document.activeElement
    const dialog = dialogRef.current
    const target =
      (initialFocus && dialog?.querySelector(initialFocus)) ||
      dialog?.querySelector(`.omni-modal__body :is(${FOCUSABLE})`) ||
      dialog?.querySelector(FOCUSABLE)
    target?.focus()

    const handleKey = (event) => {
      if (event.key === 'Escape') closeRef.current()
    }
    document.addEventListener('keydown', handleKey)
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', handleKey)
      document.body.style.overflow = overflow
      opener?.focus?.()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once on open
  }, [])

  // Keep Tab inside the dialog
  const trapFocus = (event) => {
    if (event.key !== 'Tab') return
    const focusable = [...dialogRef.current.querySelectorAll(FOCUSABLE)]
    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }

  const Dialog = onSubmit ? 'form' : 'div'
  const handleSubmit = onSubmit
    ? (event) => {
        event.preventDefault()
        onSubmit(event)
      }
    : undefined

  return createPortal(
    <div className="omni-modal" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <Dialog
        ref={dialogRef}
        className={`omni-modal__dialog omni-modal__dialog--${size} ${className}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onSubmit={handleSubmit}
        onKeyDown={trapFocus}
        noValidate={onSubmit ? true : undefined}
      >
        <header className="omni-modal__header">
          {icon && (
            <span className="omni-modal__badge" aria-hidden="true">
              <Icon name={icon} size={16} />
            </span>
          )}
          <div className="omni-modal__heading">
            <h2 id={titleId}>{title}</h2>
            {subtitle && <p>{subtitle}</p>}
          </div>
          <Button variant="ghost" size="sm" icon="x" iconOnly label={t('common.close')} onClick={onClose} />
        </header>

        <div className="omni-modal__body">{children}</div>

        {footer && <footer className="omni-modal__footer">{footer}</footer>}
      </Dialog>
    </div>,
    document.body,
  )
}

export default Modal
