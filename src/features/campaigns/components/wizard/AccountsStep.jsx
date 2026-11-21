// =============================================================
// Step 2 · Accounts & channels (Figma D2)
//   platform tabs ("WhatsApp · 5 of 9 selected") · search · show filter
//   2-column grid of checkbox cards; "In 11.11 Flash Sale" badge when an
//   account is already used by another live campaign.
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Tabs from '@/shared/components/Tabs/Tabs'
import Button from '@/shared/components/Button/Button'
import SearchInput from '@/shared/components/SearchInput/SearchInput'
import Select from '@/shared/components/Select/Select'
import ChoiceCard from '@/shared/components/ChoiceCard/ChoiceCard'
import Pill from '@/shared/components/Pill/Pill'
import PlatformMark from '@/shared/components/PlatformMark/PlatformMark'
import { FieldError } from '@/shared/components/FormField/FormField'
import SectionHeading from '@/shared/components/SectionHeading/SectionHeading'
import { ACCOUNTS, PLATFORM_ORDER } from '../../campaigns.mock'

function AccountsStep({ campaign, onChange, showErrors, inUse }) {
  const { t } = useTranslation()
  const [platform, setPlatform] = useState(PLATFORM_ORDER[0])
  const [query, setQuery] = useState('')
  const [show, setShow] = useState('all')

  const selected = new Set(campaign.accountIds)
  const platformAccounts = ACCOUNTS.filter((account) => account.platform === platform)
  const allSelected = platformAccounts.every((account) => selected.has(account.id))
  const platformName = t(`campaigns.platforms.${platform}`)

  const text = query.trim().toLowerCase()
  const visible = platformAccounts.filter(
    (account) =>
      (show === 'all' || (show === 'selected') === selected.has(account.id)) &&
      (!text || `${account.name} ${account.address}`.toLowerCase().includes(text)),
  )

  const toggle = (id, on) =>
    onChange({ accountIds: on ? [...campaign.accountIds, id] : campaign.accountIds.filter((item) => item !== id) })

  const toggleAll = () => {
    const ids = platformAccounts.map((account) => account.id)
    onChange({
      accountIds: allSelected
        ? campaign.accountIds.filter((id) => !ids.includes(id))
        : [...campaign.accountIds, ...ids.filter((id) => !selected.has(id))],
    })
  }

  return (
    <section className="omni-wizard-step">
      <SectionHeading
        number={2}
        title={t('campaigns.wizard.accounts.heading')}
        subtitle={t('campaigns.wizard.accounts.subheading')}
        action={
          <Button variant="link" size="sm" onClick={toggleAll}>
            {t(allSelected ? 'campaigns.wizard.accounts.deselectAll' : 'campaigns.wizard.accounts.selectAll', { platform: platformName })}
          </Button>
        }
      />

      <Tabs
        label={t('campaigns.wizard.accounts.platforms')}
        value={platform}
        onChange={setPlatform}
        panelId="accounts-panel"
        items={PLATFORM_ORDER.map((id) => {
          const accounts = ACCOUNTS.filter((account) => account.platform === id)
          return {
            value: id,
            label: t(`campaigns.platforms.${id}`),
            description: t('campaigns.wizard.accounts.ofSelected', {
              count: accounts.filter((account) => selected.has(account.id)).length,
              total: accounts.length,
            }),
            icon: <PlatformMark platform={id} size={22} />,
          }
        })}
      />

      <div className="omni-wizard-step__filters">
        <SearchInput value={query} onChange={setQuery} placeholder={t('campaigns.wizard.accounts.search')} />
        <Select
          label={t('campaigns.wizard.accounts.show')}
          value={show}
          onChange={setShow}
          align="end"
          options={['all', 'selected', 'available'].map((value) => ({
            value,
            label: t(`campaigns.wizard.accounts.filters.${value}`),
          }))}
        />
      </div>

      <div id="accounts-panel" role="tabpanel" aria-label={platformName}>
        {visible.length > 0 ? (
          <div className="omni-wizard-step__grid">
            {visible.map((account) => (
              <ChoiceCard
                key={account.id}
                checked={selected.has(account.id)}
                onChange={(on) => toggle(account.id, on)}
                title={account.name}
                description={<bdi dir="ltr">{account.address}</bdi>}
                trailing={
                  inUse.has(account.id) && (
                    <Pill tone="neutral" size="sm">
                      {t('campaigns.wizard.accounts.inCampaign', { name: inUse.get(account.id) })}
                    </Pill>
                  )
                }
              />
            ))}
          </div>
        ) : (
          <p className="omni-wizard__empty">{t('campaigns.wizard.accounts.none')}</p>
        )}
      </div>

      {showErrors && campaign.accountIds.length === 0 && <FieldError>{t('campaigns.wizard.errors.accountsRequired')}</FieldError>}
    </section>
  )
}

export default AccountsStep
