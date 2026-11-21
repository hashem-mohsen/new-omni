// =============================================================
// "New Conversation" dialog (Figma: Design Enterprise CRM Inbox – modal)
//   SELECT PLATFORM          4 cards (radio group)
//   CONNECTED ACCOUNT  |  YOU'LL SEND FROM
//   FIND AN EXISTING CUSTOMER   (search → pick)
//   — or start with a new contact —
//   PHONE NUMBER OR USERNAME
//   CUSTOMER TO MESSAGE summary          [Cancel] [Start Conversation]
// The dialog shell (backdrop, Esc, focus trap) is the shared <Modal />.
// =============================================================
import { useId, useState } from 'react'
import { useTranslation } from 'react-i18next'
import Avatar from '@/shared/components/Avatar/Avatar'
import Icon from '@/shared/components/Icon/Icon'
import Modal from '@/shared/components/Modal/Modal'
import PlatformMark from '@/shared/components/PlatformMark/PlatformMark'
import Select from '@/shared/components/Select/Select'
import { PLATFORMS } from '../inbox.mock'
import { findPlatform } from '../inbox.utils'

const MAX_MATCHES = 5

function NewConversationModal({ contacts, onClose, onStart }) {
  const { t } = useTranslation()
  const titleId = useId()
  const [platformId, setPlatformId] = useState(PLATFORMS[0].id)
  const [accountId, setAccountId] = useState(PLATFORMS[0].accounts[0].id)
  const [search, setSearch] = useState('')
  const [picked, setPicked] = useState(null) // existing contact
  const [address, setAddress] = useState('') // new phone / username

  const platform = findPlatform(platformId)
  const account = platform.accounts.find((item) => item.id === accountId) ?? platform.accounts[0]
  const isPhone = platformId === 'whatsapp'

  // Unique contacts matching the search (by name or handle)
  const query = search.trim().toLowerCase()
  const matches = query
    ? [...new Map(contacts.map((contact) => [contact.name, contact])).values()]
        .filter((contact) => [contact.name, contact.handle, contact.phone].some((value) => value?.toLowerCase().includes(query)))
        .slice(0, MAX_MATCHES)
    : []

  // Recipient = picked contact, else a new contact from the typed address
  const recipient =
    picked ??
    (address.trim()
      ? { name: address.trim(), handle: address.trim().replace(/^@/, ''), phone: isPhone ? address.trim() : undefined, color: 'sky', crmStatus: 'lead', tags: [], since: new Date().toISOString() }
      : null)

  const choosePlatform = (id) => {
    setPlatformId(id)
    setAccountId(findPlatform(id).accounts[0].id)
    setAddress('')
  }

  // ←/→ move between platform cards (radio group behaviour)
  const handlePlatformKey = (event) => {
    const rtl = document.documentElement.dir === 'rtl'
    const keys = { ArrowDown: 1, ArrowUp: -1, ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 }
    if (!(event.key in keys)) return
    event.preventDefault()
    const step = keys[event.key]
    const index = PLATFORMS.findIndex((item) => item.id === platformId)
    const next = PLATFORMS[(index + step + PLATFORMS.length) % PLATFORMS.length]
    choosePlatform(next.id)
    event.currentTarget.querySelector(`[data-platform="${next.id}"]`)?.focus()
  }

  const submit = () => {
    if (recipient) onStart({ contact: recipient, accountId: account.id })
  }

  return (
    <Modal
      icon="plus"
      title={t('inbox.new.title')}
      subtitle={t('inbox.new.subtitle')}
      onClose={onClose}
      onSubmit={submit}
      initialFocus='[aria-checked="true"]'
      footer={
        <>
          <button type="button" className="omni-inbox-btn" onClick={onClose}>
            {t('inbox.new.cancel')}
          </button>
          <button type="submit" className="omni-inbox-btn omni-inbox-btn--primary" disabled={!recipient}>
            <PlatformMark platform={platform.id} size={16} />
            {t('inbox.new.start')}
          </button>
        </>
      }
    >
      <div className="omni-modal__group">
        <span className="omni-inbox-field__label" id={`${titleId}-platform`}>{t('inbox.new.platform')}</span>
        <div className="omni-modal__platforms" role="radiogroup" aria-labelledby={`${titleId}-platform`} onKeyDown={handlePlatformKey}>
          {PLATFORMS.map((item) => {
            const checked = item.id === platformId
            return (
              <button
                key={item.id}
                type="button"
                role="radio"
                aria-checked={checked}
                tabIndex={checked ? 0 : -1}
                data-platform={item.id}
                className="omni-modal__platform"
                onClick={() => choosePlatform(item.id)}
              >
                <PlatformMark platform={item.id} size={28} />
                <span>{t(`inbox.platforms.${item.id}`)}</span>
                {checked && (
                  <span className="omni-modal__platform-check">
                    <Icon name="check" size={10} />
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </div>

      <div className="omni-modal__row">
        <div className="omni-inbox-field">
          <span className="omni-inbox-field__label" aria-hidden="true">{t('inbox.new.account')}</span>
          <Select
            size="sm"
            label={t('inbox.new.account')}
            value={account.id}
            options={platform.accounts.map((item) => ({ value: item.id, label: item.name, prefix: <PlatformMark platform={platform.id} /> }))}
            onChange={setAccountId}
          />
        </div>
        <div className="omni-inbox-field">
          <span className="omni-inbox-field__label">{t('inbox.new.sendFrom')}</span>
          <div className="omni-modal__from">
            <PlatformMark platform={platform.id} size={20} />
            <span>
              <strong>{t(`inbox.platforms.${platform.id}`)}</strong>
              <span>{account.name}</span>
            </span>
          </div>
        </div>
      </div>

      <div className="omni-modal__group">
        <label className="omni-inbox-field__label" htmlFor={`${titleId}-search`}>{t('inbox.new.findCustomer')}</label>
        <div className="omni-inbox-search omni-inbox-search--lg">
          <Icon name="search" size={15} />
          <input
            id={`${titleId}-search`}
            type="search"
            autoComplete="off"
            value={search}
            placeholder={t('inbox.new.findPlaceholder')}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        {query && (
          <ul className="omni-modal__matches">
            {matches.length > 0 ? (
              matches.map((contact) => (
                <li key={contact.name}>
                  <button
                    type="button"
                    className="omni-modal__match"
                    onClick={() => {
                      setPicked(contact)
                      setAddress('')
                      setSearch('')
                    }}
                  >
                    <Avatar name={contact.name} color={contact.color} size={26} />
                    <span>{contact.name}</span>
                    <span className="omni-modal__match-handle">@{contact.handle}</span>
                  </button>
                </li>
              ))
            ) : (
              <li className="omni-modal__no-match">{t('inbox.new.noMatches')}</li>
            )}
          </ul>
        )}
      </div>

      <div className="omni-modal__or">
        <span>{t('inbox.new.or')}</span>
      </div>

      <div className="omni-modal__group">
        <label className="omni-inbox-field__label" htmlFor={`${titleId}-address`}>{t('inbox.new.recipient')}</label>
        <div className="omni-inbox-search omni-inbox-search--lg">
          <PlatformMark platform={platform.id} size={18} />
          <input
            id={`${titleId}-address`}
            type={isPhone ? 'tel' : 'text'}
            dir="ltr"
            autoComplete="off"
            value={address}
            placeholder={t(isPhone ? 'inbox.new.phonePlaceholder' : 'inbox.new.usernamePlaceholder')}
            onChange={(event) => {
              setAddress(event.target.value)
              setPicked(null)
            }}
          />
        </div>
        <p className="omni-modal__hint">{t('inbox.new.recipientHint')}</p>
      </div>

      <div className={`omni-modal__recipient ${recipient ? 'is-ready' : ''}`}>
        {recipient ? (
          <Avatar name={recipient.name} color={recipient.color} size={32} />
        ) : (
          <span className="omni-modal__recipient-empty" aria-hidden="true">?</span>
        )}
        <span className="omni-modal__recipient-text">
          <span className="omni-inbox-field__label">{t('inbox.new.customerToMessage')}</span>
          <strong>{recipient ? recipient.name : t('inbox.new.noRecipient')}</strong>
        </span>
        {recipient ? (
          <button
            type="button"
            className="omni-customer__link"
            onClick={() => {
              setPicked(null)
              setAddress('')
            }}
          >
            {t('inbox.new.clear')}
          </button>
        ) : (
          <span className="omni-modal__required">{t('inbox.new.required')}</span>
        )}
      </div>
    </Modal>
  )
}

export default NewConversationModal
