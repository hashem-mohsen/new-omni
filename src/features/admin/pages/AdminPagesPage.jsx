// =============================================================
// Admin Website › Pages – /admin/website/pages (Figma "Website · Pages — Default")
//   <TopBar /> Admin / Website / Pages · [+ New page]
//   Legal pages – Privacy policy · Terms & conditions → their editors
//   Custom pages – table (or "No custom pages yet")
// ⋯ View on website opens <site>/view/<slug>; Copy link copies it.
// Delete page → confirm (del_page) → toast + reload.
// Saving a page comes back here with its toast (AdminPageEditorPage).
// Data: get_pages and get_page_slug (each legal page) load side by side – the
// custom list never waits for the legal pages. Opening an editor hands it the
// page already loaded here, so it shows at once.
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import TopBar from '@/layout/TopBar/TopBar'
import Button from '@/shared/components/Button/Button'
import EmptyState from '@/shared/components/EmptyState/EmptyState'
import Panel from '@/shared/components/Panel/Panel'
import { useToast } from '@/shared/components/Toast/toastStore'
import { useApiData } from '@/shared/hooks/useApiData'
import { CustomPagesCard, DeletePageDialog, LegalPagesCard } from '../components/PageParts'
import { ADMIN_ROUTES, editPagePath, legalPagePath } from '../admin.routes'
import { getCustomPages, getLegalPages } from '../admin.api'
import { pageUrl } from '../pages.utils'

function AdminPagesPage() {
  const { t } = useTranslation()
  const toast = useToast()
  const navigate = useNavigate()
  const { data, loading, error, reload } = useApiData(getCustomPages)
  const legal = useApiData(getLegalPages)
  const [deletingId, setDeletingId] = useState(null)

  const pages = data ?? []
  const deleting = deletingId !== null && pages.find((page) => page.id === deletingId)
  // The URLs already in use travel with it (no reload on the new page)
  const newPage = () => navigate(ADMIN_ROUTES.newPage, { state: { slugs: data?.map((page) => page.slug) } })

  const copyLink = async (page) => {
    try {
      await navigator.clipboard.writeText(pageUrl(page.slug))
      toast(t('admin.pages.copied', { url: `/${page.slug}` }))
    } catch {
      toast(t('admin.channels.copyFailed'), { tone: 'danger' })
    }
  }

  const afterDelete = (page) => {
    setDeletingId(null)
    reload()
    toast(t('admin.pages.deleted.title'), { description: t('admin.pages.deleted.text', { name: page.title }) })
  }

  const content = () => {
    if (!data) {
      if (error) {
        return (
          <EmptyState icon="alert-triangle" title={t('admin.pages.loadError')}>
            <Button variant="primary" onClick={reload}>
              {t('admin.overview.retry')}
            </Button>
          </EmptyState>
        )
      }
      return (
        <Panel className="omni-admin-card omni-admin-companies">
          <p className="visually-hidden" role="status">
            {t('admin.pages.loading')}
          </p>
          <div className="omni-admin-skeleton__lines" aria-hidden="true">
            {Array.from({ length: 4 }, (_, i) => (
              <span key={i} className="omni-admin-bone omni-admin-bone--line" style={{ width: `${70 - i * 10}%` }} />
            ))}
          </div>
        </Panel>
      )
    }

    return (
      <>
        {error && <p className="omni-admin-companies__refresh-error">{t('admin.pages.refreshError')}</p>}
        <LegalPagesCard legal={legal.data} onEdit={(slug) => navigate(legalPagePath(slug), { state: { page: legal.data?.[slug] ?? null } })} />
        <CustomPagesCard
          pages={pages}
          onNew={() => newPage()}
          onEdit={(page) => navigate(editPagePath(page.id), { state: { page } })}
          onView={(page) => window.open(pageUrl(page.slug), '_blank', 'noopener')}
          onCopy={copyLink}
          onDelete={(page) => setDeletingId(page.id)}
        />
      </>
    )
  }

  return (
    <div className="omni-admin-overview" aria-busy={loading || undefined}>
      <TopBar
        home={{ label: t('admin.breadcrumb'), to: ADMIN_ROUTES.overview }}
        showPlan={false}
        breadcrumb={[{ label: t('sidebar.nav.website') }, { label: t('admin.pages.title') }]}
        title={t('admin.pages.title')}
        subtitle={t('admin.pages.subtitle')}
        actions={
          <Button variant="primary" size="lg" icon="plus" onClick={() => newPage()}>
            {t('admin.pages.new')}
          </Button>
        }
      />

      {content()}

      {deleting && <DeletePageDialog page={deleting} onDeleted={afterDelete} onClose={() => setDeletingId(null)} />}
    </div>
  )
}

export default AdminPagesPage
