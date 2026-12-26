// =============================================================
// Admin Website › FAQ – /admin/website/faq (Figma "Website · FAQ — Default")
//   <TopBar /> Admin / Website / FAQ · [+ New question]
//   card: questions (❔ · question / answer · [Edit] [🗑]) – or "No questions yet"
// New question / Edit → dialog → add_faq / update_faq → toast + reload.
// 🗑 → confirm (del_faq) → toast + reload.
// States: loading (skeleton lines), error (retry), empty.
// Data: get_faq, in the order it comes back (GAP-003).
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
import { DeleteFaqDialog, FaqDialog, FaqList } from '../components/FaqParts'
import { ADMIN_ROUTES } from '../admin.routes'
import { getFaqs } from '../admin.api'

function AdminFaqPage() {
  const { t } = useTranslation()
  const toast = useToast()
  const { data, loading, error, reload } = useApiData(getFaqs)
  // null | { id: null } (new) | { id } (edit)
  const [dialog, setDialog] = useState(null)
  const [deletingId, setDeletingId] = useState(null)

  const faqs = data ?? []
  const editing = dialog?.id != null && faqs.find((faq) => faq.id === dialog.id)
  const deleting = deletingId !== null && faqs.find((faq) => faq.id === deletingId)

  const afterSave = (faq, { editing }) => {
    setDialog(null)
    reload()
    const key = editing ? 'saved' : 'created'
    toast(t(`admin.faq.${key}.title`), { description: t(`admin.faq.${key}.text`, { name: faq.question }) })
  }

  const afterDelete = (faq) => {
    setDeletingId(null)
    reload()
    toast(t('admin.faq.deleted.title'), { description: t('admin.faq.deleted.text', { name: faq.question }) })
  }

  const content = () => {
    if (!data) {
      if (error) {
        return (
          <EmptyState icon="alert-triangle" title={t('admin.faq.loadError')}>
            <Button variant="primary" onClick={reload}>
              {t('admin.overview.retry')}
            </Button>
          </EmptyState>
        )
      }
      return (
        <Panel className="omni-admin-card omni-admin-companies">
          <p className="visually-hidden" role="status">
            {t('admin.faq.loading')}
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
        {error && <p className="omni-admin-companies__refresh-error">{t('admin.faq.refreshError')}</p>}
        {faqs.length === 0 ? (
          <Panel className="omni-admin-card omni-admin-companies">
            <CardEmpty large icon="help-circle" title={t('admin.faq.empty.title')} text={t('admin.faq.empty.text')}>
              <Button icon="plus" onClick={() => setDialog({ id: null })}>
                {t('admin.faq.new.button')}
              </Button>
            </CardEmpty>
          </Panel>
        ) : (
          <FaqList faqs={faqs} onEdit={(faq) => setDialog({ id: faq.id })} onDelete={(faq) => setDeletingId(faq.id)} />
        )}
      </>
    )
  }

  return (
    <div className="omni-admin-overview" aria-busy={loading || undefined}>
      <TopBar
        home={{ label: t('admin.breadcrumb'), to: ADMIN_ROUTES.overview }}
        showPlan={false}
        breadcrumb={[{ label: t('sidebar.nav.website') }, { label: t('admin.faq.title') }]}
        title={t('admin.faq.title')}
        subtitle={t('admin.faq.subtitle')}
        actions={
          <Button variant="primary" size="lg" icon="plus" onClick={() => setDialog({ id: null })}>
            {t('admin.faq.new.button')}
          </Button>
        }
      />

      {content()}

      {dialog && <FaqDialog key={dialog.id ?? 'new'} faq={editing || undefined} onSaved={afterSave} onClose={() => setDialog(null)} />}
      {deleting && <DeleteFaqDialog faq={deleting} onDeleted={afterDelete} onClose={() => setDeletingId(null)} />}
    </div>
  )
}

export default AdminFaqPage
