// =============================================================
// <CampaignsPage /> – Figma A (existing campaigns) / B (empty)
//   <TopBar /> (Dashboard / Engage / Campaigns + "Create campaign"),
//   then one card holding:
//   header: "Campaigns" + "Create campaign"
//   toolbar: status tabs (with counts) · search · type filter
//   table + footer ("Showing 8 of 8 campaigns" · auto-status note)
// =============================================================
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate, useSearchParams } from 'react-router-dom'
import TopBar from '@/layout/TopBar/TopBar'
import Button from '@/shared/components/Button/Button'
import SegmentedTabs from '@/shared/components/SegmentedTabs/SegmentedTabs'
import SearchInput from '@/shared/components/SearchInput/SearchInput'
import Select from '@/shared/components/Select/Select'
import Icon from '@/shared/components/Icon/Icon'
import Pagination from '@/shared/components/Pagination/Pagination'
import { usePagination } from '@/shared/hooks/usePagination'
import CampaignTable from './components/CampaignTable'
import CampaignsEmpty from './components/CampaignsEmpty'
import { useCampaigns } from './campaignsStore'
import { CAMPAIGN_TYPES } from './campaigns.mock'
import { STATUSES, duplicateCampaign, getStatus } from './campaigns.utils'
import './Campaigns.scss'

function CampaignsPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const { campaigns, saveCampaign, removeCampaign } = useCampaigns()
  const [status, setStatus] = useState('all')
  const [query, setQuery] = useState('')
  const [type, setType] = useState('all')

  // Status is always derived – never stored
  const withStatus = useMemo(() => campaigns.map((campaign) => ({ ...campaign, status: getStatus(campaign) })), [campaigns])

  const counts = useMemo(() => {
    const result = { all: withStatus.length }
    STATUSES.forEach((key) => (result[key] = withStatus.filter((campaign) => campaign.status === key).length))
    return result
  }, [withStatus])

  const rows = withStatus.filter(
    (campaign) =>
      (status === 'all' || campaign.status === status) &&
      (type === 'all' || campaign.type === type) &&
      campaign.name.toLowerCase().includes(query.trim().toLowerCase()),
  )

  // 10 per page (decision P-02) – the controls show once there are 2+ pages
  const pager = usePagination(rows, 10, [status, query, type])

  const handleDelete = (campaign) => {
    if (window.confirm(t('campaigns.confirmDelete', { name: campaign.name }))) removeCampaign(campaign.id)
  }

  const handleDuplicate = (campaign, options) => saveCampaign(duplicateCampaign(campaign, t('campaigns.copySuffix'), options))

  // TEMPORARY: /campaigns?demo=empty previews the first-time state
  const isEmpty = campaigns.length === 0 || params.get('demo') === 'empty'

  return (
    <div className="omni-campaigns">
      <TopBar
        breadcrumb={[{ label: t('sidebar.sections.engage') }, { label: t('campaigns.title') }]}
        title={t('campaigns.title')}
        subtitle={t('campaigns.subtitle')}
        actions={
          !isEmpty && (
            <Button variant="primary" size="lg" icon="plus" onClick={() => navigate('/campaigns/new')}>
              {t('campaigns.create')}
            </Button>
          )
        }
      />

      <section className="omni-campaigns__card" aria-label={t('campaigns.title')}>
        {isEmpty ? (
          <div className="omni-campaigns__empty-frame">
            <CampaignsEmpty />
          </div>
        ) : (
          <>
            <div className="omni-campaigns__toolbar">
              <SegmentedTabs
                label={t('campaigns.filterByStatus')}
                value={status}
                onChange={setStatus}
                items={['all', ...STATUSES].map((key) => ({
                  value: key,
                  label: key === 'all' ? t('campaigns.all') : t(`campaigns.status.${key}`),
                  count: counts[key],
                }))}
              />
              <div className="omni-campaigns__search">
                <SearchInput value={query} onChange={setQuery} placeholder={t('campaigns.search')} />
                <Select
                  label={t('campaigns.typeFilter')}
                  value={type}
                  onChange={setType}
                  align="end"
                  options={[
                    { value: 'all', label: t('campaigns.allTypes') },
                    ...CAMPAIGN_TYPES.map((item) => ({
                      value: item.id,
                      label: t(`campaigns.types.${item.id}`),
                      prefix: <Icon name={item.icon} size={14} />,
                    })),
                  ]}
                />
              </div>
            </div>

            <CampaignTable rows={pager.rows} onDelete={handleDelete} onDuplicate={handleDuplicate} />
            <Pagination page={pager.page} pageCount={pager.pageCount} onChange={pager.setPage} label={t('campaigns.pages')} />

            <footer className="omni-campaigns__footer">
              <span>{t('campaigns.showing', { shown: pager.rows.length, total: campaigns.length })}</span>
              <span className="omni-campaigns__auto">
                <Icon name="info" size={13} />
                {t('campaigns.autoStatus')}
              </span>
            </footer>
          </>
        )}
      </section>
    </div>
  )
}

export default CampaignsPage
