// App entry point: loads global styles + app systems, then mounts React into #root.
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider, createBrowserRouter } from 'react-router-dom'

// Bootstrap + our variables (compiled from SCSS)
import '@/styles/main.scss'
// App systems – imported first so <html lang/dir/data-bs-theme> are set before render
import '@/i18n'
import '@/shared/hooks/useTheme'
// The platform's active theme (Admin › Appearance) – saved copy applied before render
import '@/shared/theme/brandTheme'
import SessionProvider from '@/shared/session/SessionProvider'
import App from '@/App.jsx'

// Data router with one catch-all route: the pages stay declared in App.jsx
// (<Routes>), and features such as useBlocker (unsaved-changes guard,
// shared/hooks/useUnsavedChanges.js) work.
const router = createBrowserRouter([
  {
    path: '*',
    element: (
      // Signed-in user + workspace, available everywhere via useSession()
      <SessionProvider>
        <App />
      </SessionProvider>
    ),
  },
])

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
