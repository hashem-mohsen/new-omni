// =============================================================
// "Dubai · specific customers" (Figma G2) – opened from an account's ⋯
//   Assigning to Jerome Bell                                  [✦ VIP]
//   [Whole account | Specific customers]
//   search · Last active ⌄
//   ☐ 2 selected                                     Handled now by
//   ☐ (KA) Khalid Al Mansoori · +971… · 2m ago   Assigned  [✦ VIP]
//   1–8 of 1,204 ‹ ›                                   [Cancel] [Save]
// "Whole account" gives the agent(s) every customer of the account.
// =============================================================
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import Modal from '@/shared/components/Modal/Modal'
import Button from '@/shared/components/Button/Button'
import SegmentedTabs from '@/shared/components/SegmentedTabs/SegmentedTabs'
import SearchInput from '@/shared/components/SearchInput/SearchInput'
import Select from '@/shared/components/Select/Select'
import ChoiceCard from '@/shared/components/ChoiceCard/ChoiceCard'
import Checkbox from '@/shared/components/Checkbox/Checkbox'
import Avatar from '@/shared/components/Avatar/Avatar'
import Icon from '@/shared/components/Icon/Icon'
import Pill from '@/shared/components/Pill/Pill'
import Notice from '@/shared/components/Notice/Notice'
import Pagination from '@/shared/components/Pagination/Pagination'
import PlatformMark from '@/shared/components/PlatformMark/PlatformMark'
import { useFormat } from '@/shared/hooks/useFormat'
import { CUSTOMERS_PER_PAGE, makeCustomers } from '../agents.mock'
import { agoKey, matchesQuery } from '../agents.utils'

function CustomerPickerModal({ account, agents, pick, vipIds, onClose, onSave }) {
  const { t } = useTranslation()
  const format = useFormat()
  const customers = useMemo(() => makeCustomers(account), [account])
  const [mode, setMode] = useState(pick && !pick.customerIds.length ? 'whole' : 'specific')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('recent')
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState(() => new Set(pick?.customerIds ?? []))
  const [vip, setVip] = useState(() => new Set(vipIds))
  const handledBefore = useMemo(() => new Set(pick?.customerIds ?? []), [pick])

  const list = useMemo(() => {
    const filtered = customers.filter((customer) => matchesQuery(query, customer.name, customer.phone))
    return sort === 'name' ? [...filtered].sort((a, b) => a.name.localeCompare(b.name)) : filtered
  }, [customers, query, sort])

  const pageCount = Math.max(1, Math.ceil(list.length / CUSTOMERS_PER_PAGE))
  const current = Math.min(page, pageCount)
  const start = (current - 1) * CUSTOMERS_PER_PAGE
  const rows = list.slice(start, start + CUSTOMERS_PER_PAGE)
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
      subtitle={t('agents.customers.subtitle', {
        platform: t(`agents.platforms.${account.platform}`),
        address: account.address,
        count: account.customers,
        total: format.number(account.customers),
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
        <Notice>{t('agents.customers.wholeText', { name: assignee, count: account.customers, total: format.number(account.customers), account: account.name })}</Notice>
      ) : (
        <>
          <div className="omni-picker__filters">
            <SearchInput
              size="sm"
              value={query}
              onChange={(value) => {
                setQuery(value)
                setPage(1)
              }}
              placeholder={t('agents.customers.search')}
            />
            <Select
              size="sm"
              align="end"
              label={t('agents.customers.sort')}
              value={sort}
              onChange={setSort}
              options={[
                { value: 'recent', label: t('agents.customers.sortRecent') },
                { value: 'name', label: t('agents.customers.sortName') },
              ]}
            />
          </div>

          <div className="omni-picker__list">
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
              const [agoText, agoParams] = agoKey(customer.minutesAgo)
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
                      <span dir="ltr">{customer.phone}</span> · {t(agoText, agoParams)}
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
            {rows.length === 0 && <p className="omni-agents__none">{t('agents.customers.none')}</p>}
          </div>

          <Pagination
            variant="compact"
            page={current}
            pageCount={pageCount}
            onChange={setPage}
            label={t('agents.customers.pages')}
            summary={t('agents.customers.range', {
              start: format.number(list.length ? start + 1 : 0),
              end: format.number(start + rows.length),
              total: format.number(list.length),
            })}
          />
        </>
      )}
    </Modal>
  )
}

export default CustomerPickerModal
