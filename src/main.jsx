// App entry point: loads global styles + app systems, then mounts React into #root.
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'

// Bootstrap + our variables (compiled from SCSS)
import '@/styles/main.scss'
// App systems – imported first so <html lang/dir/data-bs-theme> are set before render
import '@/i18n'
import '@/shared/hooks/useTheme'
import SessionProvider from '@/shared/session/SessionProvider'
import App from '@/App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* BrowserRouter enables page links (used by the sidebar later) */}
    <BrowserRouter>
      {/* Signed-in user + workspace, available everywhere via useSession() */}
      <SessionProvider>
        <App />
      </SessionProvider>
    </BrowserRouter>
  </StrictMode>,
)
