// =============================================================
// Campaign list table (Figma "CampaignTable") – built on <DataTable />
//   Campaign | Duration | Accounts & channels | Agents | Status | actions
// Row actions follow the status rules (Figma C):
//   draft     → Continue · Delete
//   upcoming  → View · Edit · Duplicate
//   active    → View · Edit
//   completed → View · Edit · Duplicate for next year
// =============================================================
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import DataTable from '@/shared/components/DataTable/DataTable'
import Button from '@/shared/components/Button/Button'
import Menu from '@/shared/components/Menu/Menu'
import AvatarGroup from '@/shared/components/AvatarGroup/AvatarGroup'
import IconTile from '@/shared/components/IconTile/IconTile'
import PlatformMark from '@/shared/components/PlatformMark/PlatformMark'
import CampaignStatus from './CampaignStatus'
import { findAgent, findType, groupByPlatform } from '../campaigns.utils'
import { useCampaignText } from '../useCampaignText'

function CampaignTable({ rows, onDelete, onDuplicate }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { dateRange, timing } = useCampaignText()

  const edit = (row, step) => navigate(`/campaigns/${row.id}/edit${step ? `?step=${step}` : ''}`)

  const columns = [
    {
      key: 'campaign',
      header: t('campaigns.table.campaign'),
      width: '25%',
      rowHeader: true,
      render: (row) => (
        <span className="omni-campaign-cell">
          {/* Gold tile = live now */}
          <IconTile icon={findType(row.type).icon} tone={row.status === 'active' ? 'amber' : 'accent'} size={32} iconSize={15} />
          <span className="omni-campaign-cell__text">
            <bdi className="omni-campaign-cell__name">{row.name}</bdi>
            <span className="omni-campaign-cell__sub">{t(`campaigns.types.${row.type}`)}</span>
          </span>
        </span>
      ),
    },
    {
      key: 'duration',
      header: t('campaigns.table.duration'),
      width: '19%',
      render: (row) => {
        const info = timing(row)
        return (
          <span className="omni-campaign-cell__text">
            {row.startDate && row.endDate && <span className="omni-campaign-cell__value">{dateRange(row)}</span>}
            {info && (
              <span className={`omni-campaign-cell__sub ${info.soon ? 'is-soon' : ''} ${info.muted ? 'is-muted' : ''}`}>
                {info.text}
              </span>
            )}
          </span>
        )
      },
    },
    {
      key: 'accounts',
      header: t('campaigns.table.accounts'),
      width: '16%',
      render: (row) =>
        row.accountIds.length ? (
          <span className="omni-campaign-cell__text">
            <span className="omni-campaign-cell__value">{t('campaigns.accountsCount', { count: row.accountIds.length })}</span>
            <span className="omni-campaign-cell__marks" aria-label={groupByPlatform(row.accountIds).map((group) => t(`campaigns.platforms.${group.platform}`)).join(', ')}>
              {groupByPlatform(row.accountIds).map((group) => (
                <PlatformMark key={group.platform} platform={group.platform} size={15} />
              ))}
            </span>
          </span>
        ) : (
          <span className="omni-campaign-cell__sub is-muted">{t('campaigns.noAccounts')}</span>
        ),
    },
    {
      key: 'agents',
      header: t('campaigns.table.agents'),
      width: '13%',
      render: (row) =>
        row.agentIds.length ? (
          <AvatarGroup people={row.agentIds.map(findAgent).filter(Boolean)} max={3} />
        ) : (
          <span className="omni-campaign-cell__sub is-muted">{t('campaigns.notAssigned')}</span>
        ),
    },
    {
      key: 'status',
      header: t('campaigns.table.status'),
      width: '12%',
      render: (row) => <CampaignStatus status={row.status} campaign={row} />,
    },
    {
      key: 'actions',
      header: <span className="visually-hidden">{t('campaigns.table.actions')}</span>,
      width: '15%',
      align: 'end',
      render: (row) => {
        const draft = row.status === 'draft'
        const menuItems = []
        if (row.status === 'upcoming' || row.status === 'completed') {
          menuItems.push({
            id: 'duplicate',
            icon: 'copy',
            label: t(row.status === 'completed' ? 'campaigns.actions.duplicateNextYear' : 'campaigns.actions.duplicate'),
            onSelect: () => onDuplicate(row, { nextYear: row.status === 'completed' }),
          })
        }
        if (row.status !== 'active') {
          menuItems.push({ id: 'delete', icon: 'trash', danger: true, label: t('campaigns.actions.delete'), onSelect: () => onDelete(row) })
        }

        return (
          <span className="omni-campaign-actions">
            {draft ? (
              <>
                <Button size="sm" onClick={() => edit(row)}>
                  {t('campaigns.actions.continue')}
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  icon="trash"
                  iconOnly
                  label={t('campaigns.actions.deleteNamed', { name: row.name })}
                  onClick={() => onDelete(row)}
                />
              </>
            ) : (
              <>
                <Button size="sm" icon="eye" onClick={() => edit(row, 'review')}>
                  {t('campaigns.actions.view')}
                </Button>
                <Button
                  size="sm"
                  icon="pencil"
                  iconOnly
                  label={t('campaigns.actions.editNamed', { name: row.name })}
                  onClick={() => edit(row)}
                />
              </>
            )}
            <Menu label={t('campaigns.actions.more', { name: row.name })} items={menuItems} />
          </span>
        )
      },
    },
  ]

  return (
    <DataTable
      label={t('campaigns.title')}
      columns={columns}
      rows={rows}
      rowKey={(row) => row.id}
      empty={t('campaigns.emptyFiltered')}
      minWidth={960}
    />
  )
}

export default CampaignTable
