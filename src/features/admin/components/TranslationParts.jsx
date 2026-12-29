// =============================================================
// Settings › Languages › Edit translations – building blocks
//   <TranslationProgress done total />   "1,184 of 1,240 translated" ▬▬▬ 95%
//   <TranslationTable rows values errors language sourceName onChange />
//       Key · <Source> · source · <Language> input
//       edited row → soft amber + dot; empty → amber border + "Missing";
//       a lost placeholder → red border + "Keep {name} in the translation."
//   <TranslationsSkeleton />
// =============================================================
import { useTranslation } from 'react-i18next'
import DataTable from '@/shared/components/DataTable/DataTable'
import { FieldError } from '@/shared/components/FormField/FormField'
import ProgressBar from '@/shared/components/ProgressBar/ProgressBar'
import { useFormat } from '@/shared/hooks/useFormat'
import { isMissing } from '../languages.utils'

export function TranslationProgress({ done, total }) {
  const { t } = useTranslation()
  const { number } = useFormat()
  const percent = total ? Math.floor((done / total) * 100) : 100
  return (
    <div className="omni-admin-translations__progress">
      <strong>{t('admin.translations.progress', { done: number(done), total: number(total) })}</strong>
      <ProgressBar value={percent} color="var(--omni-positive)" label={t('admin.translations.progressLabel', { percent })} className="omni-admin-translations__bar" />
      <span className="omni-admin-themes__muted">{percent}%</span>
    </div>
  )
}

export function TranslationTable({ rows, values, edited, errors, language, sourceName, onChange }) {
  const { t } = useTranslation()

  const columns = [
    {
      key: 'key',
      header: t('admin.translations.columns.key'),
      width: '26%',
      render: (row) => (
        <code className="omni-admin-translations__key" dir="ltr">
          {edited.has(row.key) && <span className="omni-admin-translations__dot" aria-label={t('admin.translations.edited')} />}
          {row.key}
        </code>
      ),
    },
    {
      key: 'source',
      header: t('admin.translations.columns.source', { name: sourceName }),
      width: '32%',
      render: (row) => (
        <bdi dir="ltr" className="omni-admin-translations__source">
          {row.source || '—'}
        </bdi>
      ),
    },
    {
      key: 'value',
      header: <span className="omni-admin-translations__target-head">{language.name}</span>,
      render: (row) => {
        const value = values[row.key]
        const missing = isMissing(value)
        const lost = errors[row.key]
        return (
          <div className={`omni-admin-translations__cell ${lost ? 'has-error' : missing ? 'is-missing' : ''}`}>
            <span className="omni-admin-translations__field">
              <input
                type="text"
                dir={language.rtl ? 'rtl' : 'ltr'}
                value={value}
                placeholder={t('admin.translations.placeholder')}
                aria-label={t('admin.translations.inputLabel', { key: row.key, name: language.name })}
                aria-invalid={lost ? true : undefined}
                onChange={(event) => onChange(row.key, event.target.value)}
              />
              {missing && <span className="omni-admin-translations__missing">{t('admin.translations.missing')}</span>}
            </span>
            {lost && <FieldError>{t('admin.translations.keep', { token: lost[0] })}</FieldError>}
          </div>
        )
      },
    },
  ]

  return (
    <DataTable
      label={t('admin.translations.tableLabel', { name: language.name })}
      columns={columns}
      rows={rows}
      rowKey={(row) => row.key}
      rowClassName={(row) => (edited.has(row.key) ? 'is-edited' : '')}
      empty={t('admin.translations.noResults')}
      minWidth={760}
      className="omni-admin-translations__table"
    />
  )
}

const Bone = ({ className = '' }) => <span className={`omni-admin-bone ${className}`} />

export function TranslationsSkeleton() {
  return (
    <div className="omni-admin-skeleton__lines" aria-hidden="true">
      {Array.from({ length: 8 }, (_, index) => (
        <Bone key={index} className="omni-admin-translations__bone" />
      ))}
    </div>
  )
}
