// =============================================================
// "Dubai · specific customers" (Figma G2) – opened from an account's ⋯
//   Assigning to Jerome Bell                                  [✦ VIP]
//   [Whole account | Specific customers]
//   search
//   ☐ 2 selected                                     Handled now by
//   ☐ (KA) Khalid Al Mansoori · +971… · 2m ago   Assigned  [✦ VIP]
//   1–8 of 1,204 ‹ ›                                   [Cancel] [Save]
// "Whole account" gives the agent(s) every customer of the account.
// Customers come from the API (getCustomers): searched and paged on the
// server, most recently active first – no sort control (decision GAP-C20).
// WhatsApp groups show "Group" instead of a number (GAP-C21).
// Save / VIP stay on this page only until their API is known (GAP-C24).
// =============================================================
import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import Modal from '@/shared/components/Modal/Modal'
import Button from '@/shared/components/Button/Button'
import SegmentedTabs from '@/shared/components/SegmentedTabs/SegmentedTabs'
import SearchInput from '@/shared/components/SearchInput/SearchInput'
import ChoiceCard from '@/shared/components/ChoiceCard/ChoiceCard'
import Checkbox from '@/shared/components/Checkbox/Checkbox'
import Avatar from '@/shared/components/Avatar/Avatar'
import Icon from '@/shared/components/Icon/Icon'
import Pill from '@/shared/components/Pill/Pill'
import Notice from '@/shared/components/Notice/Notice'
import Pagination from '@/shared/components/Pagination/Pagination'
import PlatformMark from '@/shared/components/PlatformMark/PlatformMark'
import { useFormat } from '@/shared/hooks/useFormat'
import { useApiData } from '@/shared/hooks/useApiData'
import { getCustomers } from '../agents.api'
import { agoKey, apiErrorText, minutesSince } from '../agents.utils'

// Wait this long after the last keystroke before searching
const SEARCH_DELAY_MS = 300

function CustomerPickerModal({ account, agents, pick, vipIds, onClose, onSave }) {
  const { t } = useTranslation()
  const format = useFormat()
  const [mode, setMode] = useState(pick && !pick.customerIds.length ? 'whole' : 'specific')
  const [search, setSearch] = useState('') // what's typed
  const [query, setQuery] = useState('') // what's searched (after the delay)
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState(() => new Set(pick?.customerIds ?? []))
  const [vip, setVip] = useState(() => new Set(vipIds))
  const handledBefore = useMemo(() => new Set(pick?.customerIds ?? []), [pick])

  useEffect(() => {
    const timer = setTimeout(() => {
      setQuery(search)
      setPage(1)
    }, SEARCH_DELAY_MS)
    return () => clearTimeout(timer)
  }, [search])

  // While a page loads, the previous one stays on screen
  const { data, loading, error, reload } = useApiData(getCustomers, { key: account.id, q: query, page })
  const rows = data?.rows ?? []
  const total = data?.total
  const pageCount = data ? Math.max(1, Math.ceil(data.total / data.size)) : 1
  const start = data ? (data.page - 1) * data.size : 0
  const pageSelected = rows.filter((customer) => selected.has(customer.id)).length

  const toggleIn = (set, id, on) => {
    const next = new Set(set)
    if (on) next.add(id)
    else next.delete(id)
    return next
  }
  const togglePage = (on) =>
    setSelected((set) => rows.reduce((next, customer) => toggleIn(next, customer.id, on), set))

  const hasVip = [...selected].some((id) => vip.has(id))
  const assignee = agents.length === 1 ? agents[0].name : t('agents.customers.agentsCount', { name: agents[0]?.name, count: agents.length - 1 })
  const canSave = mode === 'whole' || selected.size > 0

  return (
    <Modal
      className="omni-picker"
      title={
        <span className="omni-picker__title">
          <PlatformMark platform={account.platform} size={20} />
          {t('agents.customers.title', { name: account.name })}
        </span>
      }
      subtitle={t(total === undefined ? 'agents.customers.subtitleLoading' : 'agents.customers.subtitle', {
        platform: t(`agents.platforms.${account.platform}`),
        address: account.address,
        count: total,
        total: format.number(total ?? 0),
      })}
      onClose={onClose}
      onSubmit={() => canSave && onSave(mode === 'whole' ? [] : [...selected], vip)}
      footer={
        <>
          <Button onClick={onClose}>{t('agents.customers.cancel')}</Button>
          <Button type="submit" variant="primary" disabled={!canSave}>
            {t('agents.customers.save')}
          </Button>
        </>
      }
    >
      <div className="omni-picker__assignee">
        <Avatar name={agents[0]?.name ?? '?'} size={24} />
        <span>
          {t('agents.customers.assigningTo')} <strong>{assignee}</strong>
        </span>
        {hasVip ? (
          <Pill size="sm" tone="amber" icon="sparkles">
            {t('agents.customers.vip')}
          </Pill>
        ) : (
          <span className="omni-picker__muted">{t('agents.customers.noVip')}</span>
        )}
      </div>

      <SegmentedTabs
        className="omni-picker__mode"
        label={t('agents.customers.modeLabel')}
        value={mode}
        onChange={setMode}
        items={[
          { value: 'whole', label: t('agents.customers.whole') },
          { value: 'specific', label: t('agents.customers.specific') },
        ]}
      />

      {mode === 'whole' ? (
        total !== undefined && (
          <Notice>{t('agents.customers.wholeText', { name: assignee, count: total, total: format.number(total), account: account.name })}</Notice>
        )
      ) : (
        <>
          <div className="omni-picker__filters">
            <SearchInput size="sm" value={search} onChange={setSearch} placeholder={t('agents.customers.search')} />
          </div>

          <div className="omni-picker__list" aria-busy={loading}>
            <div className="omni-picker__head">
              <Checkbox
                checked={rows.length > 0 && pageSelected === rows.length}
                indeterminate={pageSelected > 0}
                onChange={togglePage}
                label={t('agents.customers.selected', { count: selected.size })}
              />
              <span>{t('agents.customers.handledBy')}</span>
            </div>

            {rows.map((customer) => {
              const [agoText, agoParams] = customer.lastAt ? agoKey(minutesSince(customer.lastAt)) : []
              const isVip = vip.has(customer.id)
              return (
                <ChoiceCard
                  key={customer.id}
                  className="omni-picker__row"
                  checked={selected.has(customer.id)}
                  onChange={(on) => setSelected((set) => toggleIn(set, customer.id, on))}
                  leading={<Avatar name={customer.name} size={28} />}
                  title={customer.name}
                  description={
                    <>
                      {customer.group ? t('agents.customers.group') : <span dir="ltr">{customer.phone}</span>}
                      {agoText && <> · {t(agoText, agoParams)}</>}
                    </>
                  }
                  trailing={
                    <>
                      <span className="omni-picker__status">
                        {t(handledBefore.has(customer.id) ? 'agents.accounts.status.assigned' : 'agents.accounts.status.unassigned')}
                      </span>
                      <button
                        type="button"
                        className="omni-picker__vip"
                        aria-pressed={isVip}
                        aria-label={t('agents.customers.markVip', { name: customer.name })}
                        onClick={() => setVip((set) => toggleIn(set, customer.id, !isVip))}
                      >
                        <Icon name="sparkles" size={11} />
                        {t('agents.customers.vip')}
                      </button>
                    </>
                  }
                />
              )
            })}
            {error ? (
              <p className="omni-agents__none">
                {t('agents.customers.loadError')} – {apiErrorText(error, t)}{' '}
                <Button variant="link" size="sm" onClick={reload}>
                  {t('agents.customers.retry')}
                </Button>
              </p>
            ) : (
              rows.length === 0 && <p className="omni-agents__none">{t(loading ? 'agents.customers.loading' : 'agents.customers.none')}</p>
            )}
          </div>

          <Pagination
            page={data?.page ?? page}
            pageCount={pageCount}
            onChange={setPage}
            label={t('agents.customers.pages')}
            summary={t('agents.customers.range', {
              start: format.number(rows.length ? start + 1 : 0),
              end: format.number(start + rows.length),
              total: format.number(total ?? 0),
            })}
          />
        </>
      )}
    </Modal>
  )
}

export default CustomerPickerModal
