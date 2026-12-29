// =============================================================
// Settings › Languages – building blocks
//   <LanguageTable languages busyCode onSetDefault onEdit />
//       Language (文A tile · English · Code: en) · Direction (Left to right) ·
//       Status (• Default | Set as default) · [Edit translations] [🗑]
//       🗑 is disabled: the default one can't go (Figma tooltip, GAP-LG09) and
//       deleting has no API yet (GAP-LG02).
//   <LanguagesSkeleton />   loading rows
// =============================================================
import { useTranslation } from 'react-i18next'
import Button from '@/shared/components/Button/Button'
import DataTable from '@/shared/components/DataTable/DataTable'
import IconButton from '@/shared/components/IconButton/IconButton'
import IconTile from '@/shared/components/IconTile/IconTile'
import Pill from '@/shared/components/Pill/Pill'

export function LanguageTable({ languages, busyCode, onSetDefault, onEdit }) {
  const { t } = useTranslation()

  const columns = [
    {
      key: 'language',
      header: t('admin.languages.columns.language'),
      rowHeader: true,
      width: '52%',
      render: (language) => (
        <span className="omni-admin-languages__language">
          <IconTile icon="languages" size={36} iconSize={16} className="omni-admin-soft-tile" />
          <span className="omni-admin-list__text">
            <bdi className="omni-admin-languages__name">{language.name}</bdi>
            <span className="omni-admin-languages__code">{t('admin.languages.code', { code: language.iso ?? language.code })}</span>
          </span>
        </span>
      ),
    },
    {
      key: 'direction',
      header: t('admin.languages.columns.direction'),
      render: (language) => (
        <Pill size="sm" className="omni-admin-languages__chip">
          {t(language.rtl ? 'admin.languages.rtl' : 'admin.languages.ltr')}
        </Pill>
      ),
    },
    {
      key: 'status',
      header: t('admin.languages.columns.status'),
      render: (language) =>
        language.isDefault ? (
          <Pill size="sm" dot className="omni-admin-languages__default">
            {t('admin.languages.default')}
          </Pill>
        ) : (
          <Button size="sm" variant="ghost" className="omni-admin-languages__set" loading={busyCode === language.code} disabled={Boolean(busyCode)} onClick={() => onSetDefault(language)}>
            {t('admin.languages.setDefault')}
          </Button>
        ),
    },
    {
      key: 'actions',
      header: <span className="visually-hidden">{t('admin.languages.columns.actions')}</span>,
      align: 'end',
      render: (language) => {
        const hint = language.isDefault ? t('admin.languages.defaultHint') : t('admin.languages.deleteSoon')
        return (
          <span className="omni-admin-languages__actions">
            <Button size="sm" onClick={() => onEdit(language)}>
              {t('admin.languages.edit')}
            </Button>
            {/* A disabled button shows no tooltip – the wrapper carries it */}
            <span title={hint}>
              <IconButton icon="trash" iconSize={15} label={t('admin.languages.delete', { name: language.name })} className="omni-admin-delete-btn" disabled />
            </span>
          </span>
        )
      },
    },
  ]

  return <DataTable label={t('admin.languages.title')} columns={columns} rows={languages} rowKey={(language) => language.code} minWidth={720} className="omni-admin-languages__table" />
}

const Bone = ({ className = '' }) => <span className={`omni-admin-bone ${className}`} />

export function LanguagesSkeleton() {
  return (
    <div className="omni-admin-languages__skeleton" aria-hidden="true">
      {[0, 1].map((row) => (
        <div key={row} className="omni-admin-skeleton__person">
          <Bone className="omni-admin-bone--avatar" />
          <span>
            <Bone className="omni-admin-bone--name" />
            <Bone className="omni-admin-bone--detail" />
          </span>
        </div>
      ))}
    </div>
  )
}
