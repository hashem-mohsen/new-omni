// =============================================================
// <CommentRuleDialog /> – Figma "Comment to DM — Create rule" (+ validation error)
//   Instagram glyph · "Create comment rule" / "Edit comment rule" (GAP-23)
//   Rule name · Instagram account · Apply to (Any post or reel | Specific posts
//   + post thumbnails, "2 selected") · Keywords (chips, Enter adds) ·
//   Direct message · Link button (optional: text + URL, GAP-25) ·
//   Turn on rule after saving (Switch sm, GAP-28) · Cancel · Save rule
// Dialog 600 wide, radius 16, padding 24, gap 16.
// Validation (GAP-26): errors show after the first Save, then Save stays
// disabled until they are fixed. "Choose posts" is hidden (GAP-24).
// Status (GAP-27): on → Active; off → Draft (new / draft) or Paused.
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Modal from '@/shared/components/Modal/Modal'
import Button from '@/shared/components/Button/Button'
import Select from '@/shared/components/Select/Select'
import SegmentedTabs from '@/shared/components/SegmentedTabs/SegmentedTabs'
import Switch from '@/shared/components/Switch/Switch'
import Chip from '@/shared/components/Chip/Chip'
import Icon from '@/shared/components/Icon/Icon'
import FormField, { FieldLabel, TextArea, TextInput } from '@/shared/components/FormField/FormField'
import { useToast } from '@/shared/components/Toast/toastStore'
import { useAutomation } from '../automationStore'

// Handles stay left-to-right inside Arabic text ("@nileretail", not "nileretail@")
const ltr = (text) => `\u2066${text}\u2069`
const looksLikeUrl = (value) => /^(https?:\/\/)?[^\s.]+\.[^\s]{2,}$/i.test(value.trim())

function CommentRuleDialog({ rule, onClose }) {
  const { t } = useTranslation()
  const toast = useToast()
  const automation = useAutomation()
  const { igAccounts, posts } = automation
  const isNew = !rule

  const [form, setForm] = useState(() => ({
    name: rule?.name ?? '',
    accountId: rule?.accountId ?? igAccounts[0]?.id ?? '',
    scope: rule?.scope ?? 'any',
    postIds: rule?.postIds ?? [],
    keywords: rule?.keywords ?? [],
    message: rule?.message ?? '',
    linkText: rule?.linkText ?? '',
    linkUrl: rule?.linkUrl ?? '',
    on: rule ? rule.status === 'active' : true,
  }))
  const [keyword, setKeyword] = useState('')
  const [attempted, setAttempted] = useState(false)
  const [saving, setSaving] = useState(false)

  const set = (changes) => setForm((current) => ({ ...current, ...changes }))

  const errors = {
    name: !form.name.trim() && t('automation.rules.errors.name'),
    posts: form.scope === 'specific' && !form.postIds.length && t('automation.rules.errors.posts'),
    keywords: !form.keywords.length && t('automation.rules.errors.keywords'),
    message: !form.message.trim() && t('automation.rules.errors.message'),
    linkText: !form.linkText.trim() && form.linkUrl.trim() && t('automation.rules.errors.linkText'),
    linkUrl: form.linkText.trim() && !form.linkUrl.trim() ? t('automation.rules.errors.linkUrl') : form.linkUrl.trim() && !looksLikeUrl(form.linkUrl) && t('automation.rules.errors.linkInvalid'),
  }
  const show = (key) => (attempted && errors[key]) || undefined
  const hasErrors = Object.values(errors).some(Boolean)

  // Enter / comma / leaving the field adds the typed keyword (no duplicates, any case)
  const addKeyword = (raw = keyword) => {
    const value = raw.replace(/[,،]/g, '').trim()
    setKeyword('')
    if (!value || form.keywords.some((item) => item.toLowerCase() === value.toLowerCase())) return
    set({ keywords: [...form.keywords, value] })
  }

  const togglePost = (id) => set({ postIds: form.postIds.includes(id) ? form.postIds.filter((item) => item !== id) : [...form.postIds, id] })

  const save = async () => {
    setAttempted(true)
    if (hasErrors) return
    setSaving(true)
    try {
      const status = form.on ? 'active' : !rule || rule.status === 'draft' ? 'draft' : 'paused'
      const { on, ...values } = form
      void on
      const saved = await automation.saveItem('rules', {
        ...(rule ?? { description: '' }),
        ...values,
        name: form.name.trim(),
        message: form.message.trim(),
        postIds: form.scope === 'specific' ? form.postIds : [],
        status,
      })
      toast(t(isNew ? 'automation.rules.created' : 'automation.rules.saved', { name: saved.name }))
      onClose()
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      variant="plain"
      icon="glyph-instagram"
      title={t(isNew ? 'automation.rules.dialog.createTitle' : 'automation.rules.dialog.editTitle')}
      subtitle={t('automation.rules.dialog.subtitle')}
      onClose={onClose}
      onSubmit={save}
      className="omni-rule-dialog"
      footer={
        <>
          <Button onClick={onClose}>{t('common.cancel')}</Button>
          <Button variant="primary" type="submit" loading={saving} disabled={attempted && hasErrors}>
            {t('automation.rules.dialog.save')}
          </Button>
        </>
      }
    >
      <FormField label={t('automation.rules.dialog.name')} error={show('name')}>
        {(id, describedBy) => (
          <TextInput id={id} aria-describedby={describedBy} dir="auto" value={form.name} placeholder={t('automation.rules.dialog.namePlaceholder')} onChange={(event) => set({ name: event.target.value })} />
        )}
      </FormField>

      <FormField label={t('automation.rules.dialog.account')}>
        {(id) => (
          <Select
            id={id}
            label={t('automation.rules.dialog.account')}
            value={form.accountId}
            onChange={(accountId) => set({ accountId })}
            menuSize="lg"
            options={igAccounts.map((account) => ({ value: account.id, label: ltr(account.handle) }))}
          />
        )}
      </FormField>

      <div className="omni-field">
        <FieldLabel>{t('automation.rules.dialog.applyTo')}</FieldLabel>
        <SegmentedTabs
          className="omni-rule-dialog__scope"
          label={t('automation.rules.dialog.applyTo')}
          value={form.scope}
          onChange={(scope) => set({ scope })}
          items={[
            { value: 'any', label: t('automation.rules.dialog.anyPost') },
            { value: 'specific', label: t('automation.rules.dialog.specificPosts') },
          ]}
        />
        {form.scope === 'specific' && (
          <div className="omni-rule-posts">
            <div className="omni-rule-posts__grid" role="group" aria-label={t('automation.rules.dialog.posts')}>
              {posts.map((post, index) => {
                const checked = form.postIds.includes(post.id)
                return (
                  <button
                    key={post.id}
                    type="button"
                    aria-pressed={checked}
                    aria-label={t('automation.rules.dialog.post', { n: index + 1 })}
                    className={`omni-rule-post omni-rule-post--${post.tone} ${checked ? 'is-checked' : ''}`}
                    onClick={() => togglePost(post.id)}
                  >
                    {checked && (
                      <span className="omni-rule-post__check" aria-hidden="true">
                        <Icon name="check" size={11} />
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
            <span className="omni-rule-posts__count">{t('automation.rules.dialog.selected', { count: form.postIds.length })}</span>
          </div>
        )}
        {show('posts') && <p className="omni-field__hint omni-rule-dialog__error" role="alert">{show('posts')}</p>}
      </div>

      <FormField label={t('automation.rules.dialog.keywords')} hint={t('automation.rules.dialog.keywordsHint')} error={show('keywords')}>
        {(id, describedBy) => (
          <div className="omni-keywords">
            {form.keywords.map((item) => (
              <Chip key={item} tone="neutral" onRemove={() => set({ keywords: form.keywords.filter((value) => value !== item) })} removeLabel={t('automation.rules.dialog.removeKeyword', { keyword: item })}>
                {item}
              </Chip>
            ))}
            <input
              id={id}
              aria-describedby={describedBy}
              aria-invalid={show('keywords') ? true : undefined}
              dir="auto"
              value={keyword}
              placeholder={t(form.keywords.length ? 'automation.rules.dialog.addKeyword' : 'automation.rules.dialog.keywordPlaceholder')}
              onChange={(event) => (/[,،]$/.test(event.target.value) ? addKeyword(event.target.value) : setKeyword(event.target.value))}
              onBlur={() => addKeyword()}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault()
                  addKeyword()
                }
                if (event.key === 'Backspace' && !keyword && form.keywords.length) set({ keywords: form.keywords.slice(0, -1) })
              }}
            />
          </div>
        )}
      </FormField>

      <FormField label={t('automation.rules.dialog.message')} error={show('message')}>
        {(id, describedBy) => (
          <TextArea
            id={id}
            aria-describedby={describedBy}
            rows={3}
            dir="auto"
            value={form.message}
            placeholder={t('automation.rules.dialog.messagePlaceholder')}
            onChange={(event) => set({ message: event.target.value })}
          />
        )}
      </FormField>

      <div className="omni-field">
        <FieldLabel optional={t('automation.rules.dialog.optional')}>{t('automation.rules.dialog.link')}</FieldLabel>
        <div className="omni-rule-dialog__link">
          <FormField label={<span className="visually-hidden">{t('automation.rules.dialog.linkText')}</span>} error={show('linkText')}>
            {(id, describedBy) => (
              <TextInput id={id} aria-describedby={describedBy} dir="auto" value={form.linkText} placeholder={t('automation.rules.dialog.linkText')} onChange={(event) => set({ linkText: event.target.value })} />
            )}
          </FormField>
          <FormField label={<span className="visually-hidden">{t('automation.rules.dialog.linkUrl')}</span>} error={show('linkUrl')}>
            {(id, describedBy) => (
              <TextInput id={id} aria-describedby={describedBy} dir="ltr" value={form.linkUrl} placeholder="nileretail.com/prices" onChange={(event) => set({ linkUrl: event.target.value })} />
            )}
          </FormField>
        </div>
      </div>

      <Switch size="sm" label={t('automation.rules.dialog.turnOn')} checked={form.on} onChange={(on) => set({ on })} />
    </Modal>
  )
}

export default CommentRuleDialog
