// =============================================================
// Step 3 "Review & save" – what changes per agent before saving
//   (AM) Arwa Mostafa      [+ Dubai] [+ Riyadh] [− Cairo HQ]
// `saving` → the Save button shows a spinner and is disabled.
// =============================================================
import { useTranslation } from 'react-i18next'
import Modal from '@/shared/components/Modal/Modal'
import Button from '@/shared/components/Button/Button'
import Avatar from '@/shared/components/Avatar/Avatar'
import Pill from '@/shared/components/Pill/Pill'

function ReviewModal({ changes, changeCount, accountName, saving = false, onClose, onSave }) {
  const { t } = useTranslation()

  return (
    <Modal
      title={t('agents.review.title')}
      subtitle={t('agents.review.subtitle', { count: changeCount, agents: changes.length })}
      onClose={onClose}
      onSubmit={onSave}
      footer={
        <>
          <Button onClick={onClose}>{t('agents.review.back')}</Button>
          <Button type="submit" variant="primary" icon="check" loading={saving}>
            {t('agents.review.save')}
          </Button>
        </>
      }
    >
      <ul className="omni-review-list">
        {changes.map(({ agent, added, removed }) => (
          <li key={agent.id}>
            <Avatar name={agent.name} size={28} />
            <div>
              <strong>{agent.name}</strong>
              <span className="omni-review-list__pills">
                {added.map((id) => (
                  <Pill key={id} size="sm" tone="green" icon="plus">
                    {accountName(id)}
                  </Pill>
                ))}
                {removed.map((id) => (
                  <Pill key={id} size="sm" tone="red" icon="minus">
                    {accountName(id)}
                  </Pill>
                ))}
              </span>
            </div>
          </li>
        ))}
      </ul>
    </Modal>
  )
}

export default ReviewModal
