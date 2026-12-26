// =============================================================
// Admin Website › Testimonials – /admin/website/testimonials
// (Figma "Website · Testimonials — Default")
//   <TopBar /> Admin / Website / Testimonials · [+ New testimonial]
//   cards, 2 a row – or "No testimonials yet"
// New testimonial / ✎ → dialog → add_testimonial / update_testimonial →
// toast + reload. 🗑 → confirm (del_testi) → toast + reload.
// States: loading (skeleton cards), error (retry), empty.
// Data: get_testi, in the order it comes back (GAP-T06).
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import TopBar from '@/layout/TopBar/TopBar'
import Button from '@/shared/components/Button/Button'
import EmptyState from '@/shared/components/EmptyState/EmptyState'
import Panel from '@/shared/components/Panel/Panel'
import { useToast } from '@/shared/components/Toast/toastStore'
import { useApiData } from '@/shared/hooks/useApiData'
import { CardEmpty } from '../components/AdminCard'
import { DeleteTestimonialDialog, TestimonialDialog, TestimonialGrid } from '../components/TestimonialParts'
import { ADMIN_ROUTES } from '../admin.routes'
import { getTestimonials } from '../admin.api'

function AdminTestimonialsPage() {
  const { t } = useTranslation()
  const toast = useToast()
  const { data, loading, error, reload } = useApiData(getTestimonials)
  // null | { id: null } (new) | { id } (edit)
  const [dialog, setDialog] = useState(null)
  const [deletingId, setDeletingId] = useState(null)

  const testimonials = data ?? []
  const editing = dialog?.id != null && testimonials.find((item) => item.id === dialog.id)
  const deleting = deletingId !== null && testimonials.find((item) => item.id === deletingId)

  const afterSave = (item, { editing }) => {
    setDialog(null)
    reload()
    const key = editing ? 'saved' : 'created'
    toast(t(`admin.testimonials.${key}.title`), { description: t(`admin.testimonials.${key}.text`, { name: item.name }) })
  }

  const afterDelete = (item) => {
    setDeletingId(null)
    reload()
    toast(t('admin.testimonials.deleted.title'), { description: t('admin.testimonials.deleted.text', { name: item.name }) })
  }

  const content = () => {
    if (!data) {
      if (error) {
        return (
          <EmptyState icon="alert-triangle" title={t('admin.testimonials.loadError')}>
            <Button variant="primary" onClick={reload}>
              {t('admin.overview.retry')}
            </Button>
          </EmptyState>
        )
      }
      return (
        <>
          <p className="visually-hidden" role="status">
            {t('admin.testimonials.loading')}
          </p>
          <div className="omni-admin-testimonials" aria-hidden="true">
            {Array.from({ length: 2 }, (_, i) => (
              <span key={i} className="omni-admin-bone omni-admin-testimonial__bone" />
            ))}
          </div>
        </>
      )
    }

    return (
      <>
        {error && <p className="omni-admin-companies__refresh-error">{t('admin.testimonials.refreshError')}</p>}
        {testimonials.length === 0 ? (
          <Panel className="omni-admin-card omni-admin-companies omni-admin-empty-soft">
            <CardEmpty large icon="quote" title={t('admin.testimonials.empty.title')} text={t('admin.testimonials.empty.text')}>
              <Button icon="plus" onClick={() => setDialog({ id: null })}>
                {t('admin.testimonials.new.button')}
              </Button>
            </CardEmpty>
          </Panel>
        ) : (
          <TestimonialGrid testimonials={testimonials} onEdit={(item) => setDialog({ id: item.id })} onDelete={(item) => setDeletingId(item.id)} />
        )}
      </>
    )
  }

  return (
    <div className="omni-admin-overview" aria-busy={loading || undefined}>
      <TopBar
        home={{ label: t('admin.breadcrumb'), to: ADMIN_ROUTES.overview }}
        showPlan={false}
        breadcrumb={[{ label: t('sidebar.nav.website') }, { label: t('admin.testimonials.title') }]}
        title={t('admin.testimonials.title')}
        subtitle={t('admin.testimonials.subtitle')}
        actions={
          <Button variant="primary" size="lg" icon="plus" onClick={() => setDialog({ id: null })}>
            {t('admin.testimonials.new.button')}
          </Button>
        }
      />

      {content()}

      {dialog && <TestimonialDialog key={dialog.id ?? 'new'} testimonial={editing || undefined} onSaved={afterSave} onClose={() => setDialog(null)} />}
      {deleting && <DeleteTestimonialDialog testimonial={deleting} onDeleted={afterDelete} onClose={() => setDeletingId(null)} />}
    </div>
  )
}

export default AdminTestimonialsPage
