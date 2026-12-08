// =============================================================
// "New Conversation" dialog (Figma: Design Enterprise CRM Inbox – modal)
//   SELECT PLATFORM          4 cards (radio group)
//   CONNECTED ACCOUNT  |  YOU'LL SEND FROM
//   FIND AN EXISTING CUSTOMER   (search → pick)
//   — or start with a new contact —
//   PHONE NUMBER OR USERNAME
//   CUSTOMER TO MESSAGE summary          [Cancel] [Start Conversation]
// The dialog shell (backdrop, Esc, focus trap) is the shared <Modal />.
// Data: `accounts` (omni_inbox/accounts) – a platform without accounts is
// greyed out; an account that can't start chats (canStart / online) shows
// "Unavailable" (GAP-IN15). The search is omni_inbox/customers, limited to the
// chosen account (GAP-IN13). Picking fills "Customer to message"; Start opens
// that conversation (GAP-IN12). A new number needs its first message sent
// (Socket.IO – phase I-3), so Start stays off for it (GAP-IN14).
// =============================================================
import { useEffect, useId, useState } from 'react'
import { useTranslation } from 'react-i18next'
import Avatar from '@/shared/components/Avatar/Avatar'
import Icon from '@/shared/components/Icon/Icon'
import Modal from '@/shared/components/Modal/Modal'
import PlatformMark from '@/shared/components/PlatformMark/PlatformMark'
import Select from '@/shared/components/Select/Select'
import { useApiData } from '@/shared/hooks/useApiData'
import { PLATFORMS } from '@/features/channels/channels.utils'
import { searchCustomers } from '../inbox.api'

const MAX_MATCHES = 5
// Wait this long after the last keystroke before searching
const SEARCH_DELAY_MS = 300

const usable = (account) => account.canStart && account.online
const accountsOf = (accounts, platform) => accounts.filter((account) => account.platform === platform)

function NewConversationModal({ accounts, onClose, onStart }) {
  const { t } = useTranslation()
  const titleId = useId()
  const [platformId, setPlatformId] = useState(() => accounts[0]?.platform ?? PLATFORMS[0])
  const [accountKey, setAccountKey] = useState(() => (accounts.find(usable) ?? accounts[0])?.key ?? null)
  const [search, setSearch] = useState('')
  const [query, setQuery] = useState('') // `search` after the delay
  const [picked, setPicked] = useState(null) // an existing conversation
  const [address, setAddress] = useState('') // new phone / username (phase I-3)

  useEffect(() => {
    const timer = setTimeout(() => setQuery(search), SEARCH_DELAY_MS)
    return () => clearTimeout(timer)
  }, [search])

  const platformAccounts = accountsOf(accounts, platformId)
  const account = platformAccounts.find((item) => item.key === accountKey) ?? platformAccounts[0] ?? null
  const isPhone = platformId === 'whatsapp'

  // Customers of the chosen account matching the search
  const { data: found, loading: searching, error: searchError } = useApiData(searchCustomers, { q: query })
  const matches = (found ?? []).filter((item) => item.account.id === account?.key).slice(0, MAX_MATCHES)

  // Only an existing conversation can be opened for now
  const recipient = picked
  const canStart = Boolean(recipient) && Boolean(account && usable(account))

  const choosePlatform = (id) => {
    const list = accountsOf(accounts, id)
    if (!list.length) return
    setPlatformId(id)
    setAccountKey((list.find(usable) ?? list[0]).key)
    setPicked(null)
    setAddress('')
  }

  // ←/→ move between the platform cards that have accounts (radio group behaviour)
  const handlePlatformKey = (event) => {
    const rtl = document.documentElement.dir === 'rtl'
    const keys = { ArrowDown: 1, ArrowUp: -1, ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 }
    if (!(event.key in keys)) return
    event.preventDefault()
    const enabled = PLATFORMS.filter((id) => accountsOf(accounts, id).length)
    if (!enabled.length) return
    const index = enabled.indexOf(platformId)
    const next = enabled[(index + keys[event.key] + enabled.length) % enabled.length]
    choosePlatform(next)
    event.currentTarget.querySelector(`[data-platform="${next}"]`)?.focus()
  }

  const submit = () => {
    if (canStart) onStart(recipient)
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
          <button type="submit" className="omni-inbox-btn omni-inbox-btn--primary" disabled={!canStart}>
            <PlatformMark platform={platformId} size={16} />
            {t('inbox.new.start')}
          </button>
        </>
      }
    >
      <div className="omni-modal__group">
        <span className="omni-inbox-field__label" id={`${titleId}-platform`}>{t('inbox.new.platform')}</span>
        <div className="omni-modal__platforms" role="radiogroup" aria-labelledby={`${titleId}-platform`} onKeyDown={handlePlatformKey}>
          {PLATFORMS.map((id) => {
            const checked = id === platformId
            // No connected account on this platform → greyed out
            const empty = accountsOf(accounts, id).length === 0
            return (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={checked}
                disabled={empty}
                tabIndex={checked ? 0 : -1}
                data-platform={id}
                className="omni-modal__platform"
                onClick={() => choosePlatform(id)}
              >
                <PlatformMark platform={id} size={32} />
                <span>{t(`inbox.platforms.${id}`)}</span>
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
            value={account?.key ?? ''}
            placeholder={t('inbox.new.noAccounts')}
            disabled={platformAccounts.length === 0}
            options={platformAccounts.map((item) => ({
              value: item.key,
              label: item.detail ? `${item.name} · ${item.detail}` : item.name,
              prefix: <PlatformMark platform={platformId} />,
              meta: usable(item) ? undefined : t('inbox.new.unavailable'),
            }))}
            onChange={(key) => {
              setAccountKey(key)
              setPicked(null)
            }}
          />
        </div>
        <div className="omni-inbox-field">
          <span className="omni-inbox-field__label">{t('inbox.new.sendFrom')}</span>
          <div className="omni-modal__from">
            <PlatformMark platform={platformId} size={20} />
            <span>
              <strong>{t(`inbox.platforms.${platformId}`)}</strong>
              <span>{account?.name ?? '—'}</span>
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
        {query.trim() && (
          <ul className="omni-modal__matches" aria-busy={searching}>
            {matches.length > 0 ? (
              matches.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    className="omni-modal__match"
                    onClick={() => {
                      setPicked(item)
                      setAddress('')
                      setSearch('')
                    }}
                  >
                    <Avatar name={item.contact.name} src={item.contact.photo} size={26} />
                    <span>
                      <bdi>{item.contact.name}</bdi>
                    </span>
                    <span className="omni-modal__match-handle">
                      <bdi dir="ltr">{[item.contact.phone, item.account.name].filter(Boolean).join(' · ')}</bdi>
                    </span>
                  </button>
                </li>
              ))
            ) : (
              <li className="omni-modal__no-match">
                {searching ? t('inbox.new.searching') : searchError ? searchError.message : t('inbox.new.noMatches')}
              </li>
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
          <PlatformMark platform={platformId} size={18} />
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
        <p className="omni-modal__hint">{t(address.trim() ? 'inbox.new.newNumberSoon' : 'inbox.new.recipientHint')}</p>
      </div>

      <div className={`omni-modal__recipient ${recipient ? 'is-ready' : ''}`}>
        {recipient ? (
          <Avatar name={recipient.contact.name} src={recipient.contact.photo} size={32} />
        ) : (
          <span className="omni-modal__recipient-empty" aria-hidden="true">?</span>
        )}
        <span className="omni-modal__recipient-text">
          <span className="omni-inbox-field__label">{t('inbox.new.customerToMessage')}</span>
          <strong>
            <bdi>{recipient ? recipient.contact.name : t('inbox.new.noRecipient')}</bdi>
          </strong>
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
