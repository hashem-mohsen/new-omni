// =============================================================
// <AppLayout /> – page frame: sidebar on the start side + content area
// (start = left in English, right in Arabic – handled by flexbox + dir)
// =============================================================
import Sidebar from '@/layout/Sidebar/Sidebar'

function AppLayout({ children }) {
  return (
    <div className="d-flex min-vh-100">
      <Sidebar />
      <main className="flex-grow-1 bg-body-tertiary">{children}</main>
    </div>
  )
}

export default AppLayout
