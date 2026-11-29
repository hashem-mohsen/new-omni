// =============================================================
// <Drawer /> – full-height panel that slides in from the end side
// -------------------------------------------------------------
//   <Drawer label="Lena Ortiz" onClose={close}>
//     …header, tabs, content…
//   </Drawer>
// Figma "Contact details (drawer)": 540 wide, full height, white,
// shadow 0 0 40 #0A1438 25%, over the dimmed page.
// The content draws its own header (put a close button in it).
// Esc / backdrop close it; Tab stays inside; focus returns to the opener;
// the page behind does not scroll (same behaviour as <Modal />).
// Full width below 576px.
// =============================================================
import { useRef } from 'react'
import { createPortal } from 'react-dom'
import { useDialog } from '@/shared/hooks/useDialog'
import './Drawer.scss'

function Drawer({ label, labelledBy, width = 540, onClose, className = '', children }) {
  const panelRef = useRef(null)
  const trapFocus = useDialog(panelRef, { onClose })

  return createPortal(
    <div className="omni-drawer" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <aside
        ref={panelRef}
        className={`omni-drawer__panel ${className}`}
        style={{ '--omni-drawer-w': `${width}px` }}
        role="dialog"
        aria-modal="true"
        aria-label={labelledBy ? undefined : label}
        aria-labelledby={labelledBy}
        onKeyDown={trapFocus}
      >
        {children}
      </aside>
    </div>,
    document.body,
  )
}

export default Drawer
