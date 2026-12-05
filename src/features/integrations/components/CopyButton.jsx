// =============================================================
// <CopyButton /> – "Copy" → "Copied" for 2 s (API key, signing secret)
//   <CopyButton value={key} label="Copy the API key" className="…" />
// =============================================================
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

function CopyButton({ value, label, className = '' }) {
  const { t } = useTranslation()
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return undefined
    const timer = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(timer)
  }, [copied])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  return (
    <button type="button" className={`omni-int-copy ${className}`} aria-label={label} onClick={copy}>
      <span aria-live="polite">{t(copied ? 'integrations.copied' : 'integrations.copy')}</span>
    </button>
  )
}

export default CopyButton
