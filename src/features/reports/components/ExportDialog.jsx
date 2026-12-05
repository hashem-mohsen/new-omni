// =============================================================
// <ExportDialog /> – Figma "Reports — Export CSV" + "Export ready" toast
//   "Export report" · "Download the data behind this report as CSV files."
//   Date range (presets + the page's custom range, decision 16)
//   Include: Conversations summary ✓ · Message volume ✓ · Agent performance ✓ ·
//            Campaigns (checkbox cards: radius 9, padding 10 12, gap 10)
//   note "Large exports are prepared in the background…" · Cancel · Export CSV
// Export CSV is disabled with nothing picked (decision 17), shows a spinner,
// then the dark toast "Your export is ready · 3 CSV files · Last 30 days"
// with Download → one CSV per section (decisions 18 / 19).
// Dialog 540 wide (radius 16, padding 24, gap 16).
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Modal from '@/shared/components/Modal/Modal'
import Button from '@/shared/components/Button/Button'
import Select from '@/shared/components/Select/Select'
import ChoiceCard from '@/shared/components/ChoiceCard/ChoiceCard'
import Notice from '@/shared/components/Notice/Notice'
import FormField, { FieldLabel } from '@/shared/components/FormField/FormField'
import { useToast } from '@/shared/components/Toast/toastStore'
import { useFormat } from '@/shared/hooks/useFormat'
import { fromISODate } from '@/shared/utils/date'
import { downloadFile } from '@/features/calls/calls.utils'
import { useCampaigns } from '@/features/campaigns/campaignsStore'
import { DATE_PRESETS, presetRange } from '@/layout/TopBar/dateRange'
import { exportReport, getReport } from '../reports.api'
import { EXPORT_SECTIONS, buildCsvFiles } from '../reports.utils'

function ExportDialog({ range, onClose }) {
  const { t } = useTranslation()
  const toast = useToast()
  const { locale } = useFormat()
  const { campaigns } = useCampaigns()
  const [rangeId, setRangeId] = useState(range.preset)
  const [picked, setPicked] = useState(() => EXPORT_SECTIONS.filter((item) => item.checked).map((item) => item.id))
  const [busy, setBusy] = useState(false)

  const full = new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric', year: 'numeric' })
  const dates = (item) => (item.start === item.end ? full.format(fromISODate(item.start)) : full.formatRange(fromISODate(item.start), fromISODate(item.end)))
  const ranges = [...DATE_PRESETS.map((preset) => presetRange(preset)), ...(range.preset === 'custom' ? [range] : [])]
  const rangeName = (item) => t(`topbar.range.presets.${item.preset}`)
  const chosen = ranges.find((item) => item.preset === rangeId) ?? ranges[2]

  const toggle = (id, checked) => setPicked((current) => (checked ? [...current, id] : current.filter((item) => item !== id)))

  const submit = async () => {
    if (!picked.length) return
    setBusy(true)
    try {
      const sections = EXPORT_SECTIONS.map((item) => item.id).filter((id) => picked.includes(id))
      const [, report] = await Promise.all([exportReport({ ...chosen, sections }), getReport(chosen)])
      const files = buildCsvFiles({ sections, report, campaigns, range: chosen, t })
      toast(t('reports.export.ready'), {
        tone: 'dark',
        description: t('reports.export.readyText', { count: files.length, range: rangeName(chosen) }),
        action: { label: t('reports.export.download'), onClick: () => files.forEach((file) => downloadFile(file.name, file.content)) },
      })
      onClose()
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal
      variant="plain"
      title={t('reports.export.title')}
      subtitle={t('reports.export.subtitle')}
      onClose={onClose}
      onSubmit={submit}
      className="omni-report-export"
      footer={
        <>
          <Button onClick={onClose}>{t('common.cancel')}</Button>
          <Button variant="primary" type="submit" loading={busy} disabled={!picked.length}>
            {t('reports.exportCsv')}
          </Button>
        </>
      }
    >
      <FormField label={t('reports.export.dateRange')}>
        {(id) => (
          <Select
            id={id}
            label={t('reports.export.dateRange')}
            value={chosen.preset}
            onChange={setRangeId}
            menuSize="lg"
            options={ranges.map((item) => ({ value: item.preset, label: `${rangeName(item)} · ${dates(item)}` }))}
          />
        )}
      </FormField>

      <fieldset className="omni-report-export__include">
        <legend>
          <FieldLabel>{t('reports.export.include')}</FieldLabel>
        </legend>
        {EXPORT_SECTIONS.map((item) => (
          <ChoiceCard
            key={item.id}
            type="checkbox"
            checked={picked.includes(item.id)}
            onChange={(checked) => toggle(item.id, checked)}
            title={t(`reports.export.sections.${item.id}.title`)}
            description={t(`reports.export.sections.${item.id}.text`)}
          />
        ))}
      </fieldset>

      <Notice tone="neutral" icon="info">
        {t('reports.export.note')}
      </Notice>
    </Modal>
  )
}

export default ExportDialog
