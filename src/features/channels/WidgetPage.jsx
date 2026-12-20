// =============================================================
// <WidgetPage /> – Figma "Website widget — Setup"  (/channels/widget)
//   <TopBar /> Dashboard / Channels / Website widget · Discard · Save widget
//   settings card (fill, radius 16, padding 20 22, gap 16):
//     "Channels in the widget" – one row per connected platform (C-22):
//       #F7F8FA, radius 10, padding 10 12, gap 12 · logo · name / account · switch
//     Greeting (60px, radius 10) · Button color (4 swatches) · Position
//     (Bottom left | Bottom right, 198 × 36) · "Install on your website" –
//     dark code box (#0A1131, radius 10, padding 14) + Copy · hint
//   Preview card (380, padding 16, gap 12): page mock 348 × 460 (#F7F8FA, radius
//     12) with the chat popup (260, radius 14, header in the button colour) and
//     the 52px round button.
// Discard → last saved values (disabled when nothing changed) · Save → toast.
// Leaving with unsaved changes asks first (useUnsavedChanges).
// At least one channel must be on (C-23). The widget's corner is a physical
// side of the customer's website, so it does not flip in Arabic.
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import TopBar from '@/layout/TopBar/TopBar'
import Button from '@/shared/components/Button/Button'
import EmptyState from '@/shared/components/EmptyState/EmptyState'
import Icon from '@/shared/components/Icon/Icon'
import Notice from '@/shared/components/Notice/Notice'
import PlatformMark from '@/shared/components/PlatformMark/PlatformMark'
import SegmentedTabs from '@/shared/components/SegmentedTabs/SegmentedTabs'
import Switch from '@/shared/components/Switch/Switch'
import FormField, { TextArea } from '@/shared/components/FormField/FormField'
import UnsavedChangesDialog from '@/shared/components/UnsavedChangesDialog/UnsavedChangesDialog'
import { useToast } from '@/shared/components/Toast/toastStore'
import { useApiData } from '@/shared/hooks/useApiData'
import { useUnsavedChanges } from '@/shared/hooks/useUnsavedChanges'
import CopyButton from '@/features/integrations/components/CopyButton'
import { Joined } from '@/features/integrations/components/IntegrationsParts'
import { getChannels, saveWidget } from './channels.api'
import { GREETING_MAX, WIDGET_COLORS, WIDGET_PLATFORMS, isConnected, sameWidget, widgetCode } from './channels.utils'
import { ChannelLogo } from './components/ChannelParts'
import '@/features/contacts/Contacts.scss'
import '@/features/integrations/Integrations.scss'
import './Channels.scss'

function WidgetPreview({ widget, platforms, business }) {
  const { t } = useTranslation()
  const side = { [widget.position]: 16 }
  return (
    <div className="omni-ch-preview" style={{ '--omni-ch-widget': WIDGET_COLORS[widget.color] }} role="img" aria-label={t('channels.widget.previewLabel')}>
      <span className="omni-ch-preview__bar" />
      <span className="omni-ch-preview__lines">
        <span />
        <span />
        <span />
        <span />
      </span>
      <div className="omni-ch-preview__popup" style={side}>
        <div className="omni-ch-preview__head">
          <strong>{business}</strong>
          <span dir="auto">{widget.greeting.trim() || t('channels.widget.defaultGreeting')}</span>
        </div>
        <ul>
          {platforms.map((platform) => (
            <li key={platform}>
              <PlatformMark platform={platform} variant="social" size={16} />
              <span>{t('channels.widget.chatOn', { name: t(`channels.platforms.${platform}.name`) })}</span>
              <Icon name="chevron-right" size={12} flipRtl />
            </li>
          ))}
        </ul>
      </div>
      <span className="omni-ch-preview__fab" style={side}>
        <Icon name="x" size={18} />
      </span>
    </div>
  )
}

function WidgetPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const toast = useToast()
  const { data, error, reload } = useApiData(getChannels)
  const [saved, setSaved] = useState(null)
  const [draft, setDraft] = useState(null)
  const [saving, setSaving] = useState(false)

  const base = saved ?? data?.widget
  const widget = draft ?? base
  const dirty = Boolean(draft && base && !sameWidget(draft, base))
  const update = (changes) => setDraft({ ...widget, ...changes })
  const guard = useUnsavedChanges(dirty && !saving)

  // First connected account of each platform the widget can show (C-22)
  const accounts = WIDGET_PLATFORMS.map((platform) => ({ platform, channel: data?.channels.find((channel) => channel.platform === platform && isConnected(channel)) })).filter(
    (item) => item.channel,
  )
  const shown = accounts.filter((item) => widget?.platforms[item.platform]).map((item) => item.platform)
  const noneOn = accounts.length > 0 && shown.length === 0

  const save = async () => {
    setSaving(true)
    try {
      setSaved(await saveWidget(widget))
      setDraft(null)
      toast(t('channels.widget.saved'))
    } finally {
      setSaving(false)
    }
  }

  const accountLine = (channel) =>
    channel.platform === 'whatsapp' ? <Joined parts={[channel.name, channel.identifier]} /> : <bdi>{channel.platform === 'instagram' ? channel.identifier : channel.name}</bdi>

  return (
    <div className="omni-integrations omni-channels-page">
      <TopBar
        breadcrumb={[{ label: t('channels.title'), to: '/channels' }, { label: t('channels.widget.title') }]}
        title={t('channels.widget.title')}
        subtitle={t('channels.widget.subtitle')}
        actions={
          <>
            <Button size="lg" disabled={!dirty || saving} onClick={() => setDraft(null)}>
              {t('channels.widget.discard')}
            </Button>
            <Button variant="primary" size="lg" loading={saving} disabled={!widget || !accounts.length || noneOn} onClick={save}>
              {t('channels.widget.save')}
            </Button>
          </>
        }
      />

      {!widget ? (
        <section className="omni-int-panel" aria-busy={!error}>
          <EmptyState icon={error ? 'alert-triangle' : 'channels'} title={t(error ? 'channels.loadError' : 'channels.loading')}>
            {error && (
              <Button variant="primary" onClick={reload}>
                {t('channels.retry')}
              </Button>
            )}
          </EmptyState>
        </section>
      ) : (
        <div className="omni-ch-widget">
          <section className="omni-ch-widget__settings" aria-labelledby="omni-ch-widget-channels">
            <h2 id="omni-ch-widget-channels">{t('channels.widget.channels')}</h2>
            {accounts.length ? (
              <ul className="omni-ch-widget__rows">
                {accounts.map(({ platform, channel }) => (
                  <li key={platform} className="omni-ch-widget__row">
                    <ChannelLogo platform={platform} size={24} logo={20} />
                    <span className="omni-ch-widget__account">
                      <strong>{t(`channels.platforms.${platform}.name`)}</strong>
                      <span>{accountLine(channel)}</span>
                    </span>
                    <Switch
                      checked={Boolean(widget.platforms[platform])}
                      onChange={(value) => update({ platforms: { ...widget.platforms, [platform]: value } })}
                      label={<span className="visually-hidden">{t('channels.widget.showNamed', { name: t(`channels.platforms.${platform}.name`) })}</span>}
                    />
                  </li>
                ))}
              </ul>
            ) : (
              <Notice
                tone="neutral"
                action={
                  <Button size="sm" onClick={() => navigate('/channels')}>
                    {t('channels.widget.goConnect')}
                  </Button>
                }
              >
                {t('channels.widget.noChannels')}
              </Notice>
            )}
            {noneOn && (
              <p className="omni-field__error omni-ch-widget__error" role="alert">
                <Icon name="alert-circle" size={13} />
                {t('channels.widget.noneOn')}
              </p>
            )}

            <FormField label={t('channels.widget.greeting')} hint={widget.greeting.length > GREETING_MAX - 20 ? `${widget.greeting.length}/${GREETING_MAX}` : undefined}>
              {(id, describedBy) => (
                <TextArea
                  id={id}
                  aria-describedby={describedBy}
                  dir="auto"
                  rows={2}
                  maxLength={GREETING_MAX}
                  className="omni-ch-widget__greeting"
                  placeholder={t('channels.widget.defaultGreeting')}
                  value={widget.greeting}
                  onChange={(event) => update({ greeting: event.target.value })}
                />
              )}
            </FormField>

            <div className="omni-ch-widget__pair">
              <div>
                <span className="omni-field__label" id="omni-ch-color">
                  {t('channels.widget.color')}
                </span>
                <div className="omni-ch-swatches" role="radiogroup" aria-labelledby="omni-ch-color">
                  {Object.entries(WIDGET_COLORS).map(([key, value]) => (
                    <button
                      key={key}
                      type="button"
                      role="radio"
                      aria-checked={widget.color === key}
                      aria-label={t(`channels.widget.colors.${key}`)}
                      title={t(`channels.widget.colors.${key}`)}
                      className="omni-ch-swatch"
                      style={{ '--omni-ch-swatch': value }}
                      onClick={() => update({ color: key })}
                    />
                  ))}
                </div>
              </div>
              <div>
                <span className="omni-field__label">{t('channels.widget.position')}</span>
                <SegmentedTabs
                  className="omni-ch-position"
                  label={t('channels.widget.position')}
                  value={widget.position}
                  onChange={(value) => update({ position: value })}
                  items={[
                    { value: 'left', label: t('channels.widget.bottomLeft') },
                    { value: 'right', label: t('channels.widget.bottomRight') },
                  ]}
                />
              </div>
            </div>

            <div className="omni-ch-install">
              <h2>{t('channels.widget.install')}</h2>
              <div className="omni-int-secret omni-ch-code">
                <code dir="ltr">{widgetCode(data.workspace.slug)}</code>
                <CopyButton value={widgetCode(data.workspace.slug)} label={t('channels.widget.copyCode')} />
              </div>
              <p className="omni-int-hint">{t('channels.widget.installHint')}</p>
            </div>
          </section>

          <section className="omni-ch-widget__preview" aria-labelledby="omni-ch-widget-preview">
            <h2 id="omni-ch-widget-preview">{t('channels.widget.preview')}</h2>
            <WidgetPreview widget={widget} platforms={shown} business={data.workspace.name} />
          </section>
        </div>
      )}

      {guard.blocked && <UnsavedChangesDialog onStay={guard.stay} onDiscard={guard.leave} />}
    </div>
  )
}

export default WidgetPage
