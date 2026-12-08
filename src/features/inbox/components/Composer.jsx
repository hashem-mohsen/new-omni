// =============================================================
// Message composer (Figma "Form": fill × 127 hug, border-top, padding 0/12/11)
//   (W) Replying from WhatsApp — Customer Support
//   ┌ Message Olivia Martin…                                  ┐
//   └ 😊 📎 🖼                     Press Enter to send  [Send] ┘
// `disabled` – sending is not available yet (Socket.IO – phase I-3).
// Enter sends, Shift+Enter adds a new line. Mounted with key=conversation
// id, so the draft resets when another conversation is opened.
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Icon from '@/shared/components/Icon/Icon'
import PlatformMark from '@/shared/components/PlatformMark/PlatformMark'

function Composer({ contactName, platform, channel, disabled = false, onSend }) {
  const { t } = useTranslation()
  const [text, setText] = useState('')
  const canSend = !disabled && text.trim() !== ''

  const send = () => {
    if (!canSend) return
    onSend(text.trim())
    setText('')
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    send()
  }

  const handleKeyDown = (event) => {
    // isComposing: don't send while an IME (e.g. Arabic keyboard) is mid-word
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault()
      send()
    }
  }

  return (
    <form className="omni-composer" onSubmit={handleSubmit}>
      <div className="omni-composer__from">
        <PlatformMark platform={platform} size={16} />
        <span>{t('inbox.chat.replyingFrom', { channel })}</span>
      </div>

      <div className="omni-composer__box">
        <textarea
          value={text}
          rows={2}
          dir={text ? 'auto' : undefined} // English typed in the Arabic UI stays LTR
          placeholder={disabled ? t('inbox.chat.sendingSoon') : t('inbox.chat.placeholder', { name: contactName })}
          aria-label={t('inbox.chat.placeholder', { name: contactName })}
          disabled={disabled}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={handleKeyDown}
        />
        <div className="omni-composer__bar">
          <button type="button" className="omni-inbox-btn omni-inbox-btn--ghost" aria-label={t('inbox.chat.emoji')} title={t('inbox.chat.emoji')}>
            <Icon name="smile" size={16} />
          </button>
          <button type="button" className="omni-inbox-btn omni-inbox-btn--ghost" aria-label={t('inbox.chat.attach')} title={t('inbox.chat.attach')}>
            <Icon name="paperclip" size={16} />
          </button>
          <button type="button" className="omni-inbox-btn omni-inbox-btn--ghost" aria-label={t('inbox.chat.image')} title={t('inbox.chat.image')}>
            <Icon name="image" size={16} />
          </button>
          <span className="omni-composer__hint">{t('inbox.chat.hint')}</span>
          <button type="submit" className="omni-inbox-btn omni-inbox-btn--primary" disabled={!canSend}>
            <Icon name="send" size={14} flipRtl />
            <span>{t('inbox.chat.send')}</span>
          </button>
        </div>
      </div>
    </form>
  )
}

export default Composer
