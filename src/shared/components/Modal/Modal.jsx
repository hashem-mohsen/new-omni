// =============================================================
// <Modal /> – dialog on a dimmed backdrop
// -------------------------------------------------------------
//   <Modal
//     title="Edit agent details"
//     subtitle="Arwa Mostafa · 9 accounts"
//     icon="plus"                          // optional tinted badge before the title
//     size="sm"                            // sm 440 | md 560 (default) | lg 520
//     variant="plain"                      // Figma form dialogs: radius 16, padding 24,
//                                          // no header/footer dividers, deep shadow
//     closable={false}                     // hide the ✕ (Esc / backdrop still close)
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
import { useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import { useTranslation } from 'react-i18next'
import Icon from '@/shared/components/Icon/Icon'
import Button from '@/shared/components/Button/Button'
import { useDialog } from '@/shared/hooks/useDialog'
import './Modal.scss'

function Modal({
  title,
  subtitle,
  icon,
  size = 'md',
  variant = 'default',
  closable = true,
  onClose,
  onSubmit,
  initialFocus,
  footer,
  className = '',
  children,
}) {
  const { t } = useTranslation()
  const titleId = useId()
  const dialogRef = useRef(null)

  // Focus, Esc, scroll lock, Tab trap (shared with <Drawer />)
  const trapFocus = useDialog(dialogRef, { onClose, initialFocus, bodySelector: '.omni-modal__body' })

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
        className={`omni-modal__dialog omni-modal__dialog--${size} omni-modal__dialog--${variant} ${className}`}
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
          {closable && <Button variant="ghost" size="sm" icon="x" iconOnly label={t('common.close')} onClick={onClose} />}
        </header>

        <div className="omni-modal__body">{children}</div>

        {footer && <footer className="omni-modal__footer">{footer}</footer>}
      </Dialog>
    </div>,
    document.body,
  )
}

export default Modal
