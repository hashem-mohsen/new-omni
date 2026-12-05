// =============================================================
// <LeadSourcesPage /> – Figma "Lead Sources" (Campaigns › Ads)
//   <TopBar /> Dashboard / Campaigns / Ads / Lead Sources
//     actions: Live tracking · date range (dates) · All platforms · ⟳ · Export CSV
//   KPI cards · Advertising sources · Advertisement performance table + pagination
// Decisions: the header platform filter narrows the whole page, the table
// filter only the table (L-03); ⟳ reloads (L-04); Export CSV = the table rows
// with the current filters (L-05); "↕ Customers" flips the sort (L-07);
// Ctrl/⌘+K focuses the search (L-08); Details / Customers do nothing yet (L-09).
// 6 ads per page (Figma "Showing 1–6 of 8 results").
// =============================================================
import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import TopBar from '@/layout/TopBar/TopBar'
import DateRangeMenu from '@/layout/TopBar/DateRangeMenu'
import { DEFAULT_DATE_RANGE, rangeDays } from '@/layout/TopBar/dateRange'
import { fromISODate } from '@/shared/utils/date'
import Button from '@/shared/components/Button/Button'
import Pill from '@/shared/components/Pill/Pill'
import Panel from '@/shared/components/Panel/Panel'
import Select from '@/shared/components/Select/Select'
import SearchInput from '@/shared/components/SearchInput/SearchInput'
import Pagination from '@/shared/components/Pagination/Pagination'
import EmptyState from '@/shared/components/EmptyState/EmptyState'
import Icon from '@/shared/components/Icon/Icon'
import { useApiData } from '@/shared/hooks/useApiData'
import { useFormat } from '@/shared/hooks/useFormat'
import { usePagination } from '@/shared/hooks/usePagination'
import { downloadFile, toCsv } from '@/features/calls/calls.utils'
import { LeadKpis, LeadSources } from './components/LeadOverview'
import AdsTable from './components/AdsTable'
import { getLeadSources } from './leads.api'
import { PLATFORMS } from './leads.mock'
import '@/features/contacts/Contacts.scss'
import './Leads.scss'

const PAGE_SIZE = 6
const SEARCH_ID = 'lead-ads-search'

function LeadSourcesPage() {
  const { t } = useTranslation()
  const { number, locale } = useFormat()
  const [range, setRange] = useState(DEFAULT_DATE_RANGE)
  const days = rangeDays(range)
  const [platform, setPlatform] = useState('all') // whole page
  const [tablePlatform, setTablePlatform] = useState('all')
  const [query, setQuery] = useState('')
  const [sortDesc, setSortDesc] = useState(true)
  const { data, loading, error, reload } = useApiData(getLeadSources, { days })

  // Ctrl/⌘ + K → search (L-08)
  useEffect(() => {
    const handleKey = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        document.getElementById(SEARCH_ID)?.focus()
      }
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [])

  // "Oct 31 – Nov 29, 2026"
  const rangeLabel = useMemo(
    () => new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric', year: 'numeric' }).formatRange(fromISODate(range.start), fromISODate(range.end)),
    [range, locale],
  )

  const sources = data ? data.sources.filter((source) => platform === 'all' || source.platform === platform) : []
  const pageAds = useMemo(() => (data ? data.ads.filter((ad) => platform === 'all' || ad.platform === platform) : []), [data, platform])

  // KPI values for the whole workspace, or for one platform
  const kpis = useMemo(() => {
    if (!data) return null
    const best = [...pageAds].sort((a, b) => b.customers - a.customers)[0] ?? null
    if (platform === 'all') return { ...data.summary, bestAd: best }
    const source = data.sources.find((item) => item.platform === platform)
    const ratio = source.ads / data.summary.ads
    return {
      leads: source.customers,
      leadsDelta: source.delta,
      previousLeads: Math.round(source.customers / (1 + source.delta / 100)),
      ads: source.ads,
      adsDelta: Math.round(data.summary.adsDelta * ratio),
      activeAds: Math.round(data.summary.activeAds * ratio),
      pausedAds: source.ads - Math.round(data.summary.activeAds * ratio),
      platforms: 1,
      bestAd: best,
    }
  }, [data, platform, pageAds])

  const text = query.trim().toLowerCase()
  const tableRows = pageAds
    .filter((ad) => tablePlatform === 'all' || ad.platform === tablePlatform)
    .filter((ad) => !text || ad.name.toLowerCase().includes(text) || ad.campaign.toLowerCase().includes(text) || ad.id.toLowerCase().includes(text))
    .sort((a, b) => (sortDesc ? b.customers - a.customers : a.customers - b.customers))
  const pager = usePagination(tableRows, PAGE_SIZE, [platform, tablePlatform, query, sortDesc])
  const maxShare = Math.max(0, ...pageAds.map((ad) => ad.share))

  const platformOptions = (allLabel) => [
    { value: 'all', label: allLabel, divider: true },
    ...PLATFORMS.map((id) => ({ value: id, label: t(`leads.platforms.${id}`) })),
  ]

  const exportCsv = () => {
    const header = ['ad', 'campaign', 'platform', 'id', 'customers', 'share', 'last', 'status'].map((key) => t(`leads.csv.${key}`))
    const lines = tableRows.map((ad) => [
      ad.name,
      ad.campaign,
      t(`leads.platforms.${ad.platform}`),
      ad.id,
      ad.customers,
      `${ad.share}%`,
      new Date(ad.lastCustomerAt).toLocaleString(),
      t(`leads.status.${ad.status}`),
    ])
    downloadFile('lead-sources.csv', toCsv([header, ...lines]))
  }

  const summary = text || !tableRows.length
    ? t('leads.results', { count: tableRows.length })
    : t('leads.showing', { from: pager.from, to: pager.to, total: number(tableRows.length) })

  return (
    <div className="omni-leads">
      <TopBar
        breadcrumb={[{ label: t('sidebar.nav.campaigns'), to: '/campaigns' }, { label: t('sidebar.nav.ads') }, { label: t('leads.title') }]}
        title={t('leads.title')}
        subtitle={t('leads.subtitle')}
        actions={
          <div className="omni-leads__actions">
            <Pill tone="green" size="sm" dot className="omni-leads__live">
              {t('leads.live')}
            </Pill>
            <DateRangeMenu value={range} onChange={setRange} label={rangeLabel} />
            <Select label={t('leads.platformFilter')} value={platform} onChange={setPlatform} size="sm" align="end" menuSize="lg" options={platformOptions(t('leads.allPlatforms'))} />
            <Button
              icon="refresh"
              iconOnly
              label={t('leads.refresh')}
              className={`omni-leads__refresh ${loading && data ? 'is-spinning' : ''}`}
              disabled={loading}
              onClick={reload}
            />
            <Button variant="primary" icon="download" className="omni-leads__export" disabled={!tableRows.length} onClick={exportCsv}>
              {t('leads.export')}
            </Button>
          </div>
        }
      />

      {!data ? (
        <Panel className="omni-leads__state" aria-busy={!error}>
          <EmptyState icon={error ? 'alert-triangle' : 'megaphone'} title={t(error ? 'leads.loadError' : 'leads.loading')}>
            {error && (
              <Button variant="primary" onClick={reload}>
                {t('leads.retry')}
              </Button>
            )}
          </EmptyState>
        </Panel>
      ) : (
        <>
          <LeadKpis kpis={kpis} />
          <LeadSources sources={sources} total={sources.reduce((sum, source) => sum + source.customers, 0)} />

          <Panel className="omni-lead-ads" aria-labelledby="lead-ads-title">
            <header className="omni-lead-ads__header">
              <div>
                <h2 id="lead-ads-title">{t('leads.table.title')}</h2>
                <p>{t('leads.table.subtitle', { count: kpis.ads, value: number(kpis.ads), platforms: kpis.platforms })}</p>
              </div>
              <div className="omni-lead-ads__tools">
                <SearchInput id={SEARCH_ID} size="sm" value={query} onChange={setQuery} placeholder={t('leads.table.search')} shortcut="⌘ K" />
                <Select label={t('leads.platformFilter')} value={tablePlatform} onChange={setTablePlatform} size="sm" align="end" menuSize="lg" options={platformOptions(t('leads.allPlatforms'))} />
                <Button size="sm" icon="sort" aria-pressed={!sortDesc} onClick={() => setSortDesc((value) => !value)} title={t(sortDesc ? 'leads.table.sortAsc' : 'leads.table.sortDesc')}>
                  {t('leads.table.customers')}
                </Button>
              </div>
            </header>

            <AdsTable
              rows={pager.rows}
              maxShare={maxShare}
              empty={
                text ? (
                  <EmptyState
                    className="omni-contacts-empty omni-contacts-empty--search"
                    illustration={<Icon name="search" size={22} className="omni-contacts-empty__search" />}
                    title={t('leads.noResults.title', { query: query.trim() })}
                    description={t('leads.noResults.description')}
                  >
                    <div className="omni-contacts-empty__actions">
                      <Button onClick={() => setQuery('')}>{t('leads.noResults.clear')}</Button>
                    </div>
                  </EmptyState>
                ) : (
                  t('leads.emptyFiltered')
                )
              }
            />

            <Pagination className="omni-lead-ads__footer" page={pager.page} pageCount={pager.pageCount} onChange={pager.setPage} label={t('leads.table.pages')} summary={summary} />
          </Panel>
        </>
      )}
    </div>
  )
}

export default LeadSourcesPage
