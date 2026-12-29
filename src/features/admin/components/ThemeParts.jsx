// =============================================================
// Settings › Appearance – building blocks
//   <ActiveThemeCard theme onEdit />    [W] Active theme · WA New · [✎ Edit theme]
//   <ThemeGrid themes onEdit onActivate onDuplicate onExport onDelete />
//       cards 3 a row (2 / 1 on smaller screens, GAP-A14):
//       [S] Sunset (🔒 Protected) ⋯ · description (2 lines) · Updated 16 Mar 2026
//       [✎ Edit] [✓ Set active];  ⋯ → Edit · Set active · Duplicate · Export ·
//       Delete theme (disabled + hint on a protected theme, GAP-A07)
//   <ThemesSkeleton />                  loading
//   <SetActiveDialog theme onDone onClose />   "Switch to Sunset?" → set-active-theme
//   <DeleteThemeDialog theme onDone onClose /> "Delete the Sunset theme?" → delete-theme
//   <ImportThemeDialog themes onDone onClose />
//       drop zone → (invalid file error) → file row + name / description /
//       colours → name taken? Keep both "Sunset (2)" | Replace (update-theme;
//       not for a protected theme) → import-theme (GAP-I01…I06)
// =============================================================
import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import Avatar from '@/shared/components/Avatar/Avatar'
import Button from '@/shared/components/Button/Button'
import { FieldError } from '@/shared/components/FormField/FormField'
import Icon from '@/shared/components/Icon/Icon'
import Menu from '@/shared/components/Menu/Menu'
import Modal from '@/shared/components/Modal/Modal'
import Notice from '@/shared/components/Notice/Notice'
import Panel from '@/shared/components/Panel/Panel'
import Pill from '@/shared/components/Pill/Pill'
import { useFormat } from '@/shared/hooks/useFormat'
import { requestErrorKey } from '@/features/auth/auth.errors'
import { useExpiryDate } from '../useExpiryDate'
import { COLOR_FIELDS, THEME_FILE_MAX, hasName, parseThemeFile, readColors, uniqueName } from '../appearance.utils'
import { deleteTheme, importTheme, setActiveTheme, updateTheme } from '../admin.api'

function useErrorText() {
  const { t } = useTranslation()
  return (problem) => {
    const { key, message } = requestErrorKey(problem)
    return key ? t(`auth.errors.${key}`) : message
  }
}

// One letter, as Figma ("WA New" → "W")
const letter = (name) => name.trim().charAt(0).toUpperCase() || '?'

export function ActiveThemeCard({ theme, onEdit }) {
  const { t } = useTranslation()
  return (
    <Panel className="omni-admin-card omni-admin-themes__active">
      <Avatar name={letter(theme.name)} size={36} className="omni-admin-themes__active-avatar" />
      <span className="omni-admin-themes__active-text">
        <span className="omni-admin-themes__muted">{t('admin.appearance.active')}</span>
        <bdi className="omni-admin-themes__active-name">{theme.name}</bdi>
      </span>
      <Button size="lg" icon="pencil" onClick={() => onEdit(theme)}>
        {t('admin.appearance.editTheme')}
      </Button>
    </Panel>
  )
}

function ThemeCard({ theme, onEdit, onActivate, onDuplicate, onExport, onDelete }) {
  const { t } = useTranslation()
  const day = useExpiryDate()
  const deleteLabel = theme.isProtected ? <span title={t('admin.appearance.protectedHint')}>{t('admin.appearance.menu.delete')}</span> : t('admin.appearance.menu.delete')

  return (
    <li className="omni-admin-themes__card">
      <div className="omni-admin-themes__head">
        <Avatar name={letter(theme.name)} size={36} className="omni-admin-avatar--soft" />
        <span className="omni-admin-themes__title">
          <bdi className="omni-admin-themes__name">{theme.name}</bdi>
          {theme.isProtected && (
            <Pill size="sm" icon="lock" className="omni-admin-themes__protected">
              {t('admin.appearance.protected')}
            </Pill>
          )}
        </span>
        <Menu
          label={t('admin.appearance.menu.label', { name: theme.name })}
          floating
          placement="auto"
          items={[
            { id: 'edit', label: t('admin.appearance.menu.edit'), icon: 'pencil', onSelect: () => onEdit(theme) },
            { id: 'activate', label: t('admin.appearance.menu.activate'), icon: 'check', onSelect: () => onActivate(theme) },
            { id: 'duplicate', label: t('admin.appearance.menu.duplicate'), icon: 'copy', onSelect: () => onDuplicate(theme) },
            { id: 'export', label: t('admin.appearance.menu.export'), icon: 'download', onSelect: () => onExport(theme) },
            { id: 'delete', label: deleteLabel, icon: 'trash', danger: true, divider: true, disabled: theme.isProtected, onSelect: () => onDelete(theme) },
          ]}
        />
      </div>
      {theme.description && <p className="omni-admin-themes__description">{theme.description}</p>}
      {theme.updatedAt && <span className="omni-admin-themes__muted">{t('admin.appearance.updated', { date: day(theme.updatedAt) })}</span>}
      <div className="omni-admin-themes__actions">
        <Button size="sm" icon="pencil" onClick={() => onEdit(theme)}>
          {t('admin.appearance.menu.edit')}
        </Button>
        <Button size="sm" icon="check" onClick={() => onActivate(theme)}>
          {t('admin.appearance.menu.activate')}
        </Button>
      </div>
    </li>
  )
}

export function ThemeGrid({ themes, ...handlers }) {
  return (
    <ul className="omni-admin-themes__grid">
      {themes.map((theme) => (
        <ThemeCard key={theme.id} theme={theme} {...handlers} />
      ))}
    </ul>
  )
}

const Bone = ({ className = '' }) => <span className={`omni-admin-bone ${className}`} />

export function ThemesSkeleton() {
  return (
    <ul className="omni-admin-themes__grid" aria-hidden="true">
      {Array.from({ length: 6 }, (_, index) => (
        <li key={index} className="omni-admin-themes__card">
          <div className="omni-admin-themes__head">
            <Bone className="omni-admin-bone--avatar" />
            <Bone className="omni-admin-bone--name" />
          </div>
          <Bone className="omni-admin-bone--line" />
          <Bone className="omni-admin-bone--detail" />
          <div className="omni-admin-themes__actions">
            <Bone className="omni-admin-themes__bone-button" />
            <Bone className="omni-admin-themes__bone-button" />
          </div>
        </li>
      ))}
    </ul>
  )
}

// Shared shape of the two confirm dialogs
function ConfirmThemeDialog({ icon, tone, title, text, confirmLabel, action, onDone, onClose }) {
  const { t } = useTranslation()
  const errorText = useErrorText()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  const confirm = async () => {
    setBusy(true)
    setError(null)
    try {
      await action()
      onDone()
    } catch (problem) {
      setError(errorText(problem))
      setBusy(false)
    }
  }

  return (
    <Modal
      size="sm"
      variant="plain"
      icon={icon}
      title={title}
      subtitle={text}
      onClose={onClose}
      className={`omni-admin-dialog omni-admin-plan-dialog ${tone === 'danger' ? 'omni-admin-dialog--danger' : ''}`}
      initialFocus=".omni-modal__footer button"
      footer={
        <>
          <Button onClick={onClose}>{t('common.cancel')}</Button>
          <Button variant={tone === 'danger' ? 'destructive' : 'primary'} loading={busy} onClick={confirm}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      {error && <FieldError>{error}</FieldError>}
    </Modal>
  )
}

export function SetActiveDialog({ theme, onDone, onClose }) {
  const { t } = useTranslation()
  return (
    <ConfirmThemeDialog
      icon="palette"
      title={t('admin.appearance.activate.title', { name: theme.name })}
      text={t('admin.appearance.activate.text')}
      confirmLabel={t('admin.appearance.menu.activate')}
      action={() => setActiveTheme({ id: theme.id })}
      onDone={() => onDone(theme)}
      onClose={onClose}
    />
  )
}

export function DeleteThemeDialog({ theme, onDone, onClose }) {
  const { t } = useTranslation()
  return (
    <ConfirmThemeDialog
      icon="trash"
      tone="danger"
      title={t('admin.appearance.delete.title', { name: theme.name })}
      text={t('admin.appearance.delete.text')}
      confirmLabel={t('admin.appearance.menu.delete')}
      action={() => deleteTheme({ id: theme.id })}
      onDone={() => onDone(theme)}
      onClose={onClose}
    />
  )
}

function ImportDropZone({ error, onFile }) {
  const { t } = useTranslation()
  const inputRef = useRef(null)
  const [dragging, setDragging] = useState(false)

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept=".json,application/json"
        className="visually-hidden"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(event) => {
          onFile(event.target.files?.[0])
          event.target.value = ''
        }}
      />
      <button
        type="button"
        className={`omni-admin-import__drop ${error ? 'has-error' : ''} ${dragging ? 'is-dragging' : ''}`}
        aria-describedby={error ? 'omni-admin-import-error' : undefined}
        onClick={() => inputRef.current?.click()}
        onDragOver={(event) => {
          event.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault()
          setDragging(false)
          onFile(event.dataTransfer.files?.[0])
        }}
      >
        <span className="omni-admin-import__drop-icon" aria-hidden="true">
          <Icon name="upload" size={16} />
        </span>
        <strong>{t('admin.appearance.import.drop')}</strong>
        <span>
          {t('admin.appearance.import.or')} <span className="omni-admin-import__browse">{t('admin.appearance.import.browse')}</span>
        </span>
        <span className="omni-admin-themes__muted">{t('admin.appearance.import.rules')}</span>
      </button>
      {error && (
        <div id="omni-admin-import-error">
          <FieldError>{error}</FieldError>
        </div>
      )}
    </>
  )
}

export function ImportThemeDialog({ themes, onDone, onClose }) {
  const { t } = useTranslation()
  const { number } = useFormat()
  const errorText = useErrorText()
  // { file, theme: { name, description, themeData } }
  const [picked, setPicked] = useState(null)
  const [fileError, setFileError] = useState(null)
  const [choice, setChoice] = useState('keep')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  const existing = picked && themes.find((theme) => hasName([theme], picked.theme.name))
  const canReplace = Boolean(existing) && !existing.isProtected
  const keepName = existing ? uniqueName(picked.theme.name, themes) : picked?.theme.name

  const readFile = async (file) => {
    setFileError(null)
    setError(null)
    if (!file) return
    const invalid = t('admin.appearance.import.invalid')
    if (!/\.json$/i.test(file.name) && file.type !== 'application/json') return setFileError(invalid)
    if (file.size > THEME_FILE_MAX) return setFileError(t('admin.appearance.import.tooBig'))
    const theme = parseThemeFile(await file.text(), file.name)
    if (!theme) return setFileError(invalid)
    setChoice('keep')
    setPicked({ file, theme })
  }

  const submit = async () => {
    if (!picked) return
    setBusy(true)
    setError(null)
    try {
      if (existing && choice === 'replace' && canReplace) {
        await updateTheme({ id: existing.id, themeData: picked.theme.themeData })
        onDone({ name: existing.name, replaced: true })
      } else {
        await importTheme({ ...picked.theme, name: keepName })
        onDone({ name: keepName, replaced: false })
      }
    } catch (problem) {
      setError(errorText(problem))
      setBusy(false)
    }
  }

  const colors = picked ? readColors(picked.theme.themeData, 'light') : null
  const size = picked ? (picked.file.size < 1024 ? `${picked.file.size} B` : `${number(Math.round((picked.file.size / 1024) * 10) / 10)} KB`) : ''

  return (
    <Modal
      size="sm"
      variant="plain"
      title={t('admin.appearance.import.title')}
      subtitle={t('admin.appearance.import.text')}
      onClose={busy ? () => {} : onClose}
      onSubmit={submit}
      className="omni-admin-dialog omni-admin-import"
      footer={
        <>
          <Button disabled={busy} onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button type="submit" variant="primary" loading={busy} disabled={!picked}>
            {busy ? t('admin.appearance.import.importing') : t('admin.appearance.import.submit')}
          </Button>
        </>
      }
    >
      {!picked ? (
        <ImportDropZone error={fileError} onFile={readFile} />
      ) : (
        <>
          <div className="omni-admin-import__file">
            <Icon name="file-text" size={16} />
            <span className="omni-admin-import__file-text">
              <bdi className="omni-admin-themes__name">{picked.file.name}</bdi>
              <span className="omni-admin-themes__muted">{size}</span>
            </span>
            <button type="button" className="omni-admin-import__remove" aria-label={t('admin.appearance.import.removeFile')} disabled={busy} onClick={() => setPicked(null)}>
              <Icon name="x" size={14} />
            </button>
          </div>

          {existing ? (
            <>
              <Notice tone="warning" icon="exclamation" title={t('admin.appearance.import.exists', { name: existing.name })} className="omni-admin-import__notice">
                {t('admin.appearance.import.existsText')}
              </Notice>
              <div className="omni-admin-import__choices" role="radiogroup" aria-label={t('admin.appearance.import.exists', { name: existing.name })}>
                <label className="omni-admin-import__choice">
                  <input type="radio" name="import-choice" value="keep" checked={choice === 'keep'} onChange={() => setChoice('keep')} />
                  {t('admin.appearance.import.keep', { name: keepName })}
                </label>
                <label className={`omni-admin-import__choice ${canReplace ? '' : 'is-disabled'}`} title={canReplace ? undefined : t('admin.appearance.import.replaceProtected')}>
                  <input type="radio" name="import-choice" value="replace" checked={choice === 'replace'} disabled={!canReplace} onChange={() => setChoice('replace')} />
                  {t('admin.appearance.import.replace', { name: existing.name })}
                </label>
              </div>
            </>
          ) : (
            <div className="omni-admin-import__theme">
              <bdi className="omni-admin-themes__name">{picked.theme.name}</bdi>
              {picked.theme.description && <span className="omni-admin-themes__muted">{picked.theme.description}</span>}
              <span className="omni-admin-import__swatches" aria-hidden="true">
                {COLOR_FIELDS.map((field) => (
                  <span key={field} style={{ background: colors[field] }} />
                ))}
              </span>
            </div>
          )}
        </>
      )}
      {error && <FieldError>{error}</FieldError>}
    </Modal>
  )
}
