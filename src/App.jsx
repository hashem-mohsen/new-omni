// Root component: the app frame (sidebar + content).
// Content stays empty until screens are built.
// TEMPORARY: a language switch in the content area to test RTL.
import AppLayout from '@/layout/AppLayout'
import { useLanguage } from '@/shared/hooks/useLanguage'
import { LANGUAGES } from '@/config/app.config'

function App() {
  const { language, setLanguage } = useLanguage()

  return (
    <AppLayout>
      <div className="p-4">
        <div className="btn-group">
          {Object.entries(LANGUAGES).map(([code, { label }]) => (
            <button
              key={code}
              type="button"
              className={`btn btn-sm btn-outline-primary ${language === code ? 'active' : ''}`}
              onClick={() => setLanguage(code)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
    </AppLayout>
  )
}

export default App
