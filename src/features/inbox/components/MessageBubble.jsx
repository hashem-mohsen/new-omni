// =============================================================
// One chat message. Customer → start side, white; agent → end side, blue.
// Types (Figma):
//   text   radius 10 (4 on the "tail" corner), padding 8/9/15
//   file   [pdf tile] name + "PDF · 184 KB" [download]   345 wide
//   audio  [▶] waveform 0:18                             225 wide
// Footer: "10:28 AM" (+ ✓✓ on read agent messages).
// =============================================================
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import Icon from '@/shared/components/Icon/Icon'
import { useFormat } from '@/shared/hooks/useFormat'
import { formatDuration } from '../inbox.utils'

// Fixed bar heights (%) so the waveform looks like the design
const WAVE = [30, 55, 80, 45, 95, 60, 35, 70, 100, 50, 75, 40, 85, 55, 30, 65, 90, 45, 60, 35]

function VoiceMessage({ duration }) {
  const { t } = useTranslation()
  const [playing, setPlaying] = useState(false)
  const [elapsed, setElapsed] = useState(0)

  // Fake playback: tick once a second, stop at the end
  useEffect(() => {
    if (!playing) return undefined
    const timer = setInterval(() => {
      setElapsed((seconds) => {
        if (seconds + 1 >= duration) {
          setPlaying(false)
          return 0
        }
        return seconds + 1
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [playing, duration])

  const progress = elapsed / duration

  return (
    <div className="omni-voice">
      <button
        type="button"
        className="omni-voice__play"
        aria-label={t(playing ? 'inbox.chat.pause' : 'inbox.chat.play')}
        aria-pressed={playing}
        onClick={() => setPlaying((value) => !value)}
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

      {message.type === 'file' && (
        <div className="omni-file">
          <span className="omni-file__icon">
            <Icon name="file-text" size={18} />
          </span>
          <span className="omni-file__info">
            <span className="omni-file__name" dir="auto">{message.file.name}</span>
            <span className="omni-file__meta">
              {message.file.kind} · {message.file.size}
            </span>
          </span>
          <button
            type="button"
            className="omni-inbox-btn omni-inbox-btn--ghost"
            aria-label={t('inbox.chat.download', { name: message.file.name })}
            title={t('inbox.chat.download', { name: message.file.name })}
          >
            <Icon name="download" size={16} />
          </button>
        </div>
      )}

      {message.type === 'audio' && <VoiceMessage duration={message.duration} />}

      <span className="omni-msg__footer">
        <time dateTime={new Date(message.at).toISOString()}>{format.time(message.at)}</time>
        {outgoing && message.read && <Icon name="check-check" size={12} label={t('inbox.chat.read')} className="omni-msg__read" />}
      </span>
    </div>
  )
}

export default MessageBubble
