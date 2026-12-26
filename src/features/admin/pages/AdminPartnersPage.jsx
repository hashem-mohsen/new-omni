// =============================================================
// Admin Website › Partners – /admin/website/partners (Figma "Website · Partners")
//   <TopBar /> Admin / Website / Partners · [⤒ Upload logo]
//   card: "Partner logos" [N logos] · upload tile + logo cards · hint
// Upload logo (header button, the tile, drag & drop on the tile, the empty
// state button) → PNG / JPG up to 200 KB is checked first (error in the
// tile) → add_brand_image with its progress in the tile → toast + reload.
// 🗑 → confirm (del_brand_logo) → toast + reload.
// States: loading (skeleton), error (retry), "No partner logos yet".
// Data: get_brands, in the order it comes back (GAP-P05).
// =============================================================
import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import TopBar from '@/layout/TopBar/TopBar'
import Button from '@/shared/components/Button/Button'
import EmptyState from '@/shared/components/EmptyState/EmptyState'
import Panel from '@/shared/components/Panel/Panel'
import { useToast } from '@/shared/components/Toast/toastStore'
import { useApiData } from '@/shared/hooks/useApiData'
import { requestErrorKey } from '@/features/auth/auth.errors'
import { DeleteLogoDialog, PartnerLogosCard } from '../components/PartnerParts'
import { ADMIN_ROUTES } from '../admin.routes'
import { addBrandLogo, getBrands } from '../admin.api'
import { COVER_MAX_SIZE, COVER_TYPES } from '../pages.utils'

function AdminPartnersPage() {
  const { t } = useTranslation()
  const toast = useToast()
  const inputRef = useRef(null)
  const { data, loading, error, reload } = useApiData(getBrands)
  // null | { name, progress }
  const [upload, setUpload] = useState(null)
  // null | { title, text }
  const [uploadError, setUploadError] = useState(null)
  const [deletingId, setDeletingId] = useState(null)

  const logos = data ?? []
  const deleting = deletingId !== null && logos.find((logo) => logo.id === deletingId)

  const choose = () => inputRef.current?.click()

  const send = async (file) => {
    if (!file || upload) return
    setUploadError(null)
    if (!COVER_TYPES.includes(file.type)) return setUploadError({ title: t('admin.partners.errors.typeTitle'), text: t('admin.partners.errors.typeText') })
    if (file.size > COVER_MAX_SIZE) return setUploadError({ title: t('admin.partners.errors.sizeTitle'), text: t('admin.partners.errors.sizeText') })

    setUpload({ name: file.name, progress: 0 })
    try {
      await addBrandLogo(file, { onProgress: (progress) => setUpload((current) => current && { ...current, progress }) })
      setUpload(null)
      reload()
      toast(t('admin.partners.uploaded'))
    } catch (problem) {
      const { key, message } = requestErrorKey(problem)
      setUpload(null)
      setUploadError({ title: t('admin.partners.errors.failedTitle'), text: key ? t(`auth.errors.${key}`) : message })
    }
  }

  const afterDelete = () => {
    setDeletingId(null)
    reload()
    toast(t('admin.partners.deleted'))
  }

  const content = () => {
    if (!data) {
      if (error) {
        return (
          <EmptyState icon="alert-triangle" title={t('admin.partners.loadError')}>
            <Button variant="primary" onClick={reload}>
              {t('admin.overview.retry')}
            </Button>
          </EmptyState>
        )
      }
      return (
        <Panel className="omni-admin-card omni-admin-partners">
          <p className="visually-hidden" role="status">
            {t('admin.partners.loading')}
          </p>
          <div className="omni-admin-partners__grid" aria-hidden="true">
            {Array.from({ length: 3 }, (_, i) => (
              <span key={i} className="omni-admin-bone omni-admin-partners__bone" />
            ))}
          </div>
        </Panel>
      )
    }

    return (
      <>
        {error && <p className="omni-admin-companies__refresh-error">{t('admin.partners.refreshError')}</p>}
        <PartnerLogosCard logos={logos} upload={upload} error={uploadError} onPick={choose} onDrop={send} onDelete={(logo) => setDeletingId(logo.id)} />
      </>
    )
  }

  return (
    <div className="omni-admin-overview" aria-busy={loading || Boolean(upload) || undefined}>
      <TopBar
        home={{ label: t('admin.breadcrumb'), to: ADMIN_ROUTES.overview }}
        showPlan={false}
        breadcrumb={[{ label: t('sidebar.nav.website') }, { label: t('admin.partners.title') }]}
        title={t('admin.partners.title')}
        subtitle={t('admin.partners.subtitle')}
        actions={
          <Button variant="primary" size="lg" icon="upload" disabled={Boolean(upload) || !data} onClick={choose}>
            {t('admin.partners.upload')}
          </Button>
        }
      />

      <input
        ref={inputRef}
        type="file"
        accept={COVER_TYPES.join(',')}
        className="visually-hidden"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(event) => {
          send(event.target.files?.[0])
          event.target.value = ''
        }}
      />

      {content()}

      {deleting && <DeleteLogoDialog logo={deleting} onDeleted={afterDelete} onClose={() => setDeletingId(null)} />}
    </div>
  )
}

export default AdminPartnersPage
