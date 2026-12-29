// =============================================================
// Admin Settings › Languages – /admin/settings/languages
// (Figma "Settings · Languages — Default / Default delete tooltip")
//   <TopBar /> Admin / Settings / Languages · [+ Add language] (disabled –
//   adding is not ready yet, GAP-LG14)
//   <LanguageTable />  Set as default → set-default-language → toast + reload
//                      Edit translations → the translations editor
// Data: get-all-translation-name + get-default-language. The files are the
// old web app's texts; this app's own texts stay in src/locales (GAP-LG13).
// States: loading (skeleton rows), error (retry).
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import TopBar from '@/layout/TopBar/TopBar'
import Button from '@/shared/components/Button/Button'
import EmptyState from '@/shared/components/EmptyState/EmptyState'
import Panel from '@/shared/components/Panel/Panel'
import { useToast } from '@/shared/components/Toast/toastStore'
import { useApiData } from '@/shared/hooks/useApiData'
import { requestErrorKey } from '@/features/auth/auth.errors'
import { CardEmpty } from '../components/AdminCard'
import { LanguagesSkeleton, LanguageTable } from '../components/LanguageParts'
import { toLanguage } from '../languages.utils'
import { ADMIN_ROUTES, editTranslationsPath } from '../admin.routes'
import { getLanguages, setDefaultLanguage } from '../admin.api'

function AdminLanguagesPage() {
  const { t } = useTranslation()
  const toast = useToast()
  const navigate = useNavigate()
  const { data, error, reload } = useApiData(getLanguages)
  const [busyCode, setBusyCode] = useState(null)

  const languages = data ? data.files.map((file) => toLanguage(file, data.defaultCode)) : []

  const makeDefault = async (language) => {
    setBusyCode(language.code)
    try {
      await setDefaultLanguage({ code: language.code })
      reload()
      toast(t('admin.languages.defaultSet', { name: language.name }))
    } catch (problem) {
      const { key, message } = requestErrorKey(problem)
      toast(key ? t(`auth.errors.${key}`) : message, { tone: 'danger' })
    } finally {
      setBusyCode(null)
    }
  }

  const content = () => {
    if (!data) {
      if (error) {
        return (
          <EmptyState icon="alert-triangle" title={t('admin.languages.loadError')}>
            <Button variant="primary" onClick={reload}>
              {t('admin.overview.retry')}
            </Button>
          </EmptyState>
        )
      }
      return (
        <Panel className="omni-admin-card omni-admin-languages">
          <p className="visually-hidden" role="status">
            {t('admin.languages.loading')}
          </p>
          <LanguagesSkeleton />
        </Panel>
      )
    }

    return (
      <Panel className={`omni-admin-card omni-admin-languages ${languages.length ? '' : 'omni-admin-empty-soft'}`}>
        {languages.length ? (
          <LanguageTable languages={languages} busyCode={busyCode} onSetDefault={makeDefault} onEdit={(language) => navigate(editTranslationsPath(language.code))} />
        ) : (
          <CardEmpty icon="languages" title={t('admin.languages.empty.title')} text={t('admin.languages.empty.text')} />
        )}
      </Panel>
    )
  }

  return (
    <div className="omni-admin-overview" aria-busy={!data && !error ? true : undefined}>
      <TopBar
        home={{ label: t('admin.breadcrumb'), to: ADMIN_ROUTES.overview }}
        showPlan={false}
        breadcrumb={[{ label: t('sidebar.nav.settings') }, { label: t('sidebar.nav.languages') }]}
        title={t('admin.languages.title')}
        subtitle={t('admin.languages.subtitle')}
        actions={
          // A disabled button shows no tooltip – the wrapper carries it
          <span title={t('admin.languages.addSoon')}>
            <Button variant="primary" size="lg" icon="plus" disabled>
              {t('admin.languages.add')}
            </Button>
          </span>
        }
      />
      {content()}
    </div>
  )
}

export default AdminLanguagesPage
