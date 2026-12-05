// =============================================================
// <TemplateLibraryPage /> – Figma "Automation · Template library — Default"
//   <TopBar /> (Dashboard / Automation / Template library – no page action)
//   tabs: All · WhatsApp chatbots · External event automations (counts,
//   active = navy) | search templates
//   cards (3 columns): icon tile · category pill · name · description |
//   platform icon · "7 steps" · Use template → <TemplateDialog />
// ?tab=chatbot | event opens a tab (Create → Use a template, GAP-08).
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router-dom'
import TopBar from '@/layout/TopBar/TopBar'
import Button from '@/shared/components/Button/Button'
import SegmentedTabs from '@/shared/components/SegmentedTabs/SegmentedTabs'
import SearchInput from '@/shared/components/SearchInput/SearchInput'
import Pill from '@/shared/components/Pill/Pill'
import Icon from '@/shared/components/Icon/Icon'
import PlatformMark from '@/shared/components/PlatformMark/PlatformMark'
import googleLogo from '@/assets/images/auth/google.svg'
import { AutomationLoading, AutomationNoResults } from './components/AutomationParts'
import TemplateDialog from './components/TemplateDialog'
import { useAutomation } from './automationStore'
import { CATEGORY_TONES, TEMPLATE_TABS, automationBreadcrumb } from './automation.utils'
import '@/features/contacts/Contacts.scss'
import './Automation.scss'

function TemplateIcon({ icon }) {
  if (icon === 'whatsapp') return <PlatformMark platform="whatsapp" variant="social" size={16} />
  if (icon === 'google') return <img src={googleLogo} alt="" width={16} height={16} />
  return <Icon name="braces" size={15} />
}

function TemplateLibraryPage() {
  const { t } = useTranslation()
  const [params] = useSearchParams()
  const automation = useAutomation()
  const { templates } = automation
  const [tab, setTab] = useState(() => (TEMPLATE_TABS.includes(params.get('tab')) ? params.get('tab') : 'all'))
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(null)

  const name = (template) => t(`automation.library.items.${template.id}.name`)
  const text = query.trim().toLowerCase()
  const cards = templates.filter(
    (template) =>
      (tab === 'all' || template.category === tab) &&
      (!text || name(template).toLowerCase().includes(text) || t(`automation.library.items.${template.id}.description`).toLowerCase().includes(text)),
  )
  const counts = Object.fromEntries(TEMPLATE_TABS.map((key) => [key, key === 'all' ? templates.length : templates.filter((item) => item.category === key).length]))

  return (
    <div className="omni-automation">
      <TopBar
        breadcrumb={automationBreadcrumb(t, [{ label: t('automation.library.title') }])}
        title={t('automation.library.title')}
        subtitle={t('automation.library.subtitle')}
      />

      {!automation.ready ? (
        <AutomationLoading />
      ) : (
        <>
          <div className="omni-automation__toolbar omni-library__toolbar">
            <SegmentedTabs
              className="omni-library__tabs"
              label={t('automation.library.filterBy')}
              value={tab}
              onChange={setTab}
              items={TEMPLATE_TABS.map((key) => ({ value: key, label: t(`automation.library.tabs.${key}`), count: counts[key] }))}
            />
            <div className="omni-library__search">
              <SearchInput value={query} onChange={setQuery} placeholder={t('automation.library.search')} />
            </div>
          </div>

          {cards.length ? (
            <ul className="omni-library__grid">
              {cards.map((template) => (
                <li key={template.id} className="omni-template-card">
                  <div className="omni-template-card__top">
                    <span className="omni-template-card__icon" aria-hidden="true">
                      <Icon name="automation" size={18} />
                    </span>
                    <Pill tone={CATEGORY_TONES[template.category]} size="sm">
                      {t(`automation.library.categories.${template.category}`)}
                    </Pill>
                  </div>
                  <h2 className="omni-template-card__name">{name(template)}</h2>
                  <p className="omni-template-card__text">{t(`automation.library.items.${template.id}.description`)}</p>
                  <div className="omni-template-card__footer">
                    <span className="omni-template-card__steps">
                      <TemplateIcon icon={template.icon} />
                      {t('automation.stepCount', { count: template.steps.length })}
                    </span>
                    <Button onClick={() => setOpen(template)} aria-label={t('automation.library.useNamed', { name: name(template) })}>
                      {t('automation.library.use')}
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <section className="omni-automation__card">
              {text ? <AutomationNoResults query={query.trim()} onClear={() => setQuery('')} /> : <p className="omni-automation__muted">{t('automation.library.empty')}</p>}
            </section>
          )}
        </>
      )}

      {open && <TemplateDialog template={open} onClose={() => setOpen(null)} />}
    </div>
  )
}

export default TemplateLibraryPage
