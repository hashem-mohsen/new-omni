// =============================================================
// Admin Channels › WhatsApp – /admin/channels/whatsapp/:tab
//   signup      Embedded signup (get_web_pvt / update_embed_config)
//   logs        Link logs (get_wa_gen / de_wa_den_link)
//   qr-storage  QR storage (UI only for now)
// /admin/channels/whatsapp (or an unknown tab) → Embedded signup.
// =============================================================
import { Navigate, useParams } from 'react-router-dom'
import WhatsAppSignupTab from '../components/WhatsAppSignupTab'
import WhatsAppLinkLogsTab from '../components/WhatsAppLinkLogsTab'
import WhatsAppQrStorageTab from '../components/WhatsAppQrStorageTab'
import { whatsappTabPath } from '../admin.routes'

function AdminWhatsAppPage() {
  const { tab } = useParams()
  if (tab === 'signup') return <WhatsAppSignupTab />
  if (tab === 'logs') return <WhatsAppLinkLogsTab />
  if (tab === 'qr-storage') return <WhatsAppQrStorageTab />
  return <Navigate to={whatsappTabPath('signup')} replace />
}

export default AdminWhatsAppPage
