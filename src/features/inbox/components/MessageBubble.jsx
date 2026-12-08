// =============================================================
// One chat message. Customer → start side, white; agent → end side, blue.
// Types (Figma):
//   text   radius 10 (4 on the "tail" corner), padding 8/9/15
//   file   [pdf tile] name + "PDF" [download]                345 wide
//   audio  [▶] waveform 0:18                             225 wide
// Not in Figma: image – the picture itself (opens full size in a new tab,
// GAP-IN17); other types show their label ("Video", "Sticker"…).
// Audio plays the real file (GAP-IN18).
// Footer: "10:28 AM" (+ ✓✓ on delivered agent messages).
// =============================================================
import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import Icon from '@/shared/components/Icon/Icon'
import { useFormat } from '@/shared/hooks/useFormat'
import { formatDuration } from '../inbox.utils'

// Fixed bar heights (%) so the waveform looks like the design
const WAVE = [30, 55, 80, 45, 95, 60, 35, 70, 100, 50, 75, 40, 85, 55, 30, 65, 90, 45, 60, 35]

function VoiceMessage({ link }) {
  const { t } = useTranslation()
  const audioRef = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const [duration, setDuration] = useState(0)

  const toggle = () => {
    const audio = audioRef.current
    if (!audio) return
    if (audio.paused) audio.play().catch(() => setPlaying(false))
    else audio.pause()
  }

  const progress = duration ? elapsed / duration : 0

  return (
    <div className="omni-voice">
      <audio
        ref={audioRef}
        src={link}
        preload="metadata"
        onLoadedMetadata={(event) => Number.isFinite(event.currentTarget.duration) && setDuration(Math.round(event.currentTarget.duration))}
        onTimeUpdate={(event) => setElapsed(Math.floor(event.currentTarget.currentTime))}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => {
          setPlaying(false)
          setElapsed(0)
        }}
      />
      <button
        type="button"
        className="omni-voice__play"
        aria-label={t(playing ? 'inbox.chat.pause' : 'inbox.chat.play')}
        aria-pressed={playing}
        onClick={toggle}
      >
        <Icon name={playing ? 'pause' : 'play'} size={14} />
      </button>
      <span className="omni-voice__wave" aria-hidden="true">
        {WAVE.map((height, index) => (
          <span
            key={index}
            className={index / WAVE.length < progress ? 'is-played' : ''}
            style={{ height: `${height}%` }}
          />
        ))}
      </span>
      <span className="omni-voice__time">{formatDuration(playing || elapsed ? elapsed : duration)}</span>
    </div>
  )
}

function MessageBubble({ message }) {
  const { t } = useTranslation()
  const format = useFormat()
  const outgoing = message.from === 'agent'

  return (
    <div className={`omni-msg omni-msg--${message.type} ${outgoing ? 'is-out' : 'is-in'}`}>
      {message.type === 'text' && <p className="omni-msg__text" dir="auto">{message.text}</p>}

      {message.type === 'image' && (
        <>
          <a className="omni-msg__image" href={message.image.link} target="_blank" rel="noreferrer">
            <img src={message.image.link} alt={message.image.caption || t('inbox.preview.image')} loading="lazy" />
          </a>
          {message.image.caption && <p className="omni-msg__text" dir="auto">{message.image.caption}</p>}
        </>
      )}

      {message.type === 'file' && (
        <div className="omni-file">
          <span className="omni-file__icon">
            <Icon name="file-text" size={18} />
          </span>
          <span className="omni-file__info">
            <span className="omni-file__name" dir="auto">{message.file.name}</span>
            {message.file.kind && <span className="omni-file__meta">{message.file.kind}</span>}
          </span>
          {message.file.link && (
            <a
              className="omni-inbox-btn omni-inbox-btn--ghost"
              href={message.file.link}
              target="_blank"
              rel="noreferrer"
              download
              aria-label={t('inbox.chat.download', { name: message.file.name })}
              title={t('inbox.chat.download', { name: message.file.name })}
            >
              <Icon name="download" size={16} />
            </a>
          )}
        </div>
      )}

      {message.type === 'audio' && <VoiceMessage link={message.link} />}

      {message.type === 'other' && (
        <p className="omni-msg__text">{t(`inbox.preview.${message.kind}`, { defaultValue: t('inbox.preview.other') })}</p>
      )}

      <span className="omni-msg__footer">
        <time dateTime={new Date(message.at).toISOString()}>{format.time(message.at)}</time>
        {outgoing && message.read && <Icon name="check-check" size={12} label={t('inbox.chat.read')} className="omni-msg__read" />}
      </span>
    </div>
  )
}

export default MessageBubble
