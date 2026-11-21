// =============================================================
// <AppLayout /> – page frame: sidebar on the start side + content area
// (start = left in English, right in Arabic – handled by flexbox + dir)
// =============================================================
import Sidebar from '@/layout/Sidebar/Sidebar'

function AppLayout({ children }) {
  return (
    <div className="d-flex min-vh-100">
      <Sidebar />
      {/* min-width: 0 lets wide content (tables, charts) shrink instead of overflowing */}
      <main className="flex-grow-1" style={{ minWidth: 0, background: 'var(--omni-page-bg)' }}>
        {children}
      </main>
    </div>
  )
}

export default AppLayout
