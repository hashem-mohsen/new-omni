// =============================================================
// Admin Settings › Appearance – /admin/settings/appearance
// (Figma "Settings · Appearance — Default / Theme actions / Default theme
// menu / Set active / Delete theme / Activated", "Flow · Import theme")
//   <TopBar /> Admin / Settings / Appearance · [⤒ Import theme] [+ New theme]
//   <ActiveThemeCard />   the active theme · [✎ Edit theme]
//   All themes · 13       every other theme, in API order (GAP-A04/A05)
//   <ThemeGrid />         Edit → editor · Set active → confirm → toast
//                         Duplicate → "<name> (Copy)" → toast · Export → .json
//                         Delete → confirm → toast (not a protected theme)
// States: loading (skeleton), error (retry), no other themes (GAP-A11).
// Data: list-themes.
// Set active applies the theme to this admin account: the page reloads in the
// new colours (GAP-T14) and the toast shows after the reload.
// =============================================================
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import TopBar from '@/layout/TopBar/TopBar'
import Button from '@/shared/components/Button/Button'
import EmptyState from '@/shared/components/EmptyState/EmptyState'
import Panel from '@/shared/components/Panel/Panel'
import { useToast } from '@/shared/components/Toast/toastStore'
import { useApiData } from '@/shared/hooks/useApiData'
import { saveBrandTheme } from '@/shared/theme/brandTheme'
import { requestErrorKey } from '@/features/auth/auth.errors'
import { CardEmpty } from '../components/AdminCard'
import { ActiveThemeCard, DeleteThemeDialog, ImportThemeDialog, SetActiveDialog, ThemeGrid, ThemesSkeleton } from '../components/ThemeParts'
import { exportTheme } from '../appearance.utils'
import { ADMIN_ROUTES, editThemePath } from '../admin.routes'
import { duplicateTheme, getTheme, listThemes } from '../admin.api'

// Toast to show once the page has reloaded after Set active
const FLASH_KEY = 'omni-admin-appearance-flash'

function AdminAppearancePage() {
  const { t } = useTranslation()
  const toast = useToast()
  const navigate = useNavigate()
  const { data, error, reload } = useApiData(listThemes)
  // null | { type: 'activate' | 'delete' | 'import', theme? }
  const [dialog, setDialog] = useState(null)

  // The "<name> is now active" toast saved before the reload
  useEffect(() => {
    const message = sessionStorage.getItem(FLASH_KEY)
    if (!message) return
    sessionStorage.removeItem(FLASH_KEY)
    toast(message)
  }, [toast])

  const themes = data ?? []
  const active = themes.find((theme) => theme.isActive)
  const others = themes.filter((theme) => !theme.isActive)

  const failed = (problem) => {
    const { key, message } = requestErrorKey(problem)
    toast(key ? t(`auth.errors.${key}`) : message, { tone: 'danger' })
  }

  const edit = (theme) => navigate(editThemePath(theme.id))

  const duplicate = async (theme) => {
    try {
      const copy = await duplicateTheme({ id: theme.id, name: t('admin.appearance.copyName', { name: theme.name }) })
      reload()
      toast(t('admin.appearance.duplicated.title'), { description: t('admin.appearance.duplicated.text', { name: copy.name }) })
    } catch (problem) {
      failed(problem)
    }
  }

  const exportFile = async (theme) => {
    try {
      exportTheme(theme, await getTheme({ id: theme.id }))
    } catch (problem) {
      failed(problem)
    }
  }

  const done = (message) => {
    setDialog(null)
    reload()
    toast(message.title, message.description ? { description: message.description } : undefined)
  }

  const content = () => {
    if (!data) {
      if (error) {
        return (
          <EmptyState icon="alert-triangle" title={t('admin.appearance.loadError')}>
            <Button variant="primary" onClick={reload}>
              {t('admin.overview.retry')}
            </Button>
          </EmptyState>
        )
      }
      return (
        <>
          <p className="visually-hidden" role="status">
            {t('admin.appearance.loading')}
          </p>
          <ThemesSkeleton />
        </>
      )
    }

    return (
      <>
        {active && <ActiveThemeCard theme={active} onEdit={edit} />}
        <h2 className="omni-admin-themes__count">{t('admin.appearance.all', { count: others.length })}</h2>
        {others.length ? (
          <ThemeGrid
            themes={others}
            onEdit={edit}
            onActivate={(theme) => setDialog({ type: 'activate', theme })}
            onDuplicate={duplicate}
            onExport={exportFile}
            onDelete={(theme) => setDialog({ type: 'delete', theme })}
          />
        ) : (
          <Panel className="omni-admin-card omni-admin-empty-soft">
            <CardEmpty icon="palette" title={t('admin.appearance.empty.title')} text={t('admin.appearance.empty.text')} />
          </Panel>
        )}
      </>
    )
  }

  return (
    <div className="omni-admin-overview omni-admin-themes" aria-busy={!data && !error ? true : undefined}>
      <TopBar
        home={{ label: t('admin.breadcrumb'), to: ADMIN_ROUTES.overview }}
        showPlan={false}
        breadcrumb={[{ label: t('sidebar.nav.settings') }, { label: t('sidebar.nav.appearance') }]}
        title={t('admin.appearance.title')}
        subtitle={t('admin.appearance.subtitle')}
        actions={
          <>
            <Button size="lg" icon="upload" disabled={!data} onClick={() => setDialog({ type: 'import' })}>
              {t('admin.appearance.import.button')}
            </Button>
            <Button variant="primary" size="lg" icon="plus" disabled={!data} onClick={() => navigate(ADMIN_ROUTES.newTheme)}>
              {t('admin.appearance.newTheme')}
            </Button>
          </>
        }
      />

      {content()}

      {dialog?.type === 'activate' && (
        <SetActiveDialog
          theme={dialog.theme}
          onClose={() => setDialog(null)}
          onDone={async (theme) => {
            // Save the new colours first (no flash), then reload in them
            try {
              saveBrandTheme('admin', await getTheme({ id: theme.id }))
            } catch {
              /* the reload loads the active theme anyway */
            }
            sessionStorage.setItem(FLASH_KEY, t('admin.appearance.activated', { name: theme.name }))
            window.location.reload()
          }}
        />
      )}
      {dialog?.type === 'delete' && (
        <DeleteThemeDialog
          theme={dialog.theme}
          onClose={() => setDialog(null)}
          onDone={(theme) => done({ title: t('admin.appearance.deleted.title'), description: t('admin.appearance.deleted.text', { name: theme.name }) })}
        />
      )}
      {dialog?.type === 'import' && (
        <ImportThemeDialog
          themes={themes}
          onClose={() => setDialog(null)}
          onDone={({ name, replaced }) => {
            done({ title: t('admin.appearance.imported.title'), description: t(replaced ? 'admin.appearance.imported.replaced' : 'admin.appearance.imported.text', { name }) })
            // Replacing the active theme changes the app too
            if (replaced && active && active.name.trim().toLowerCase() === name.trim().toLowerCase()) getTheme({ id: active.id }).then((themeData) => saveBrandTheme('admin', themeData), () => {})
          }}
        />
      )}
    </div>
  )
}

export default AdminAppearancePage
