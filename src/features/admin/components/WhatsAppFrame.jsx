// =============================================================
// <WhatsAppFrame tab="signup" actions={…}> – header + tabs of Channels › WhatsApp
//   <TopBar /> Admin / Channels / WhatsApp · {actions}
//   Embedded signup | Link logs | QR storage   (one URL each – leaving a tab
//   with unsaved changes asks first, see useUnsavedChanges)
// =============================================================
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import TopBar from '@/layout/TopBar/TopBar'
import Tabs from '@/shared/components/Tabs/Tabs'
import { ADMIN_ROUTES, whatsappTabPath } from '../admin.routes'
import { WHATSAPP_TABS } from '../whatsapp.utils'

const TAB_LABELS = { signup: 'signup', logs: 'logs', 'qr-storage': 'qrStorage' }

function WhatsAppFrame({ tab, actions, busy, children }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const panelId = 'omni-admin-whatsapp-panel'

  return (
    <div className="omni-admin-overview omni-admin-whatsapp" aria-busy={busy || undefined}>
      <TopBar
        home={{ label: t('admin.breadcrumb'), to: ADMIN_ROUTES.overview }}
        showPlan={false}
        breadcrumb={[{ label: t('sidebar.nav.channels') }, { label: t('admin.whatsapp.title') }]}
        title={t('admin.whatsapp.title')}
        subtitle={t('admin.whatsapp.subtitle')}
        actions={actions}
      />
      <Tabs
        label={t('admin.whatsapp.tabs.label')}
        value={tab}
        items={WHATSAPP_TABS.map((id) => ({ value: id, label: t(`admin.whatsapp.tabs.${TAB_LABELS[id]}`) }))}
        onChange={(next) => navigate(whatsappTabPath(next))}
        panelId={panelId}
        className="omni-admin-whatsapp__tabs"
      />
      <div id={panelId} role="tabpanel" className="omni-admin-whatsapp__panel">
        {children}
      </div>
    </div>
  )
}

export default WhatsAppFrame
