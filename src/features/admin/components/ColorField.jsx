// =============================================================
// <ColorField /> – colour input with a picker (Figma "Edit theme — Color picker")
//   <ColorField label="Primary" value="#E8590C" error={…} onChange={setText} />
//   [■ #E8590C]  – the swatch opens the picker:
//     saturation / brightness area · hue slider · hex + opacity (100%, read
//     only – theme colours are 6-digit hex, GAP-E09) · Suggested swatches
// `value` is the text as typed; the picker always sends a valid "#RRGGBB".
// Closes on outside click / Esc.
// =============================================================
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import FormField, { TextInput } from '@/shared/components/FormField/FormField'
import { usePopover } from '@/shared/hooks/usePopover'
import { SUGGESTED_COLORS, isHex } from '../appearance.utils'

const clamp = (value) => Math.min(1, Math.max(0, value))

function hexToHsv(hex) {
  const [r, g, b] = [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16) / 255)
  const max = Math.max(r, g, b)
  const delta = max - Math.min(r, g, b)
  let h = 0
  if (delta) {
    if (max === r) h = ((g - b) / delta) % 6
    else if (max === g) h = (b - r) / delta + 2
    else h = (r - g) / delta + 4
  }
  return { h: (h * 60 + 360) % 360, s: max ? delta / max : 0, v: max }
}

function hsvToHex({ h, s, v }) {
  const channel = (n) => {
    const k = (n + h / 60) % 6
    return Math.round((v - v * s * Math.max(0, Math.min(k, 4 - k, 1))) * 255)
  }
  return `#${[5, 3, 1].map((n) => channel(n).toString(16).padStart(2, '0')).join('')}`.toUpperCase()
}

function ColorPicker({ hex, onPick }) {
  const { t } = useTranslation()
  const current = isHex(hex) ? hexToHsv(hex) : { h: 20, s: 0.9, v: 0.9 }
  // Keep the hue while the colour is grey (s = 0 loses it)
  const [hue, setHue] = useState(current.h)
  const s = current.s
  const v = current.v
  const [text, setText] = useState(isHex(hex) ? hex.toUpperCase() : '')

  const pick = (next) => {
    const value = hsvToHex(next)
    setText(value)
    onPick(value)
  }

  const fromPointer = (event) => {
    const box = event.currentTarget.getBoundingClientRect()
    pick({ h: hue, s: clamp((event.clientX - box.left) / box.width), v: clamp(1 - (event.clientY - box.top) / box.height) })
  }

  const areaKeys = (event) => {
    const steps = { ArrowLeft: [-0.02, 0], ArrowRight: [0.02, 0], ArrowUp: [0, 0.02], ArrowDown: [0, -0.02] }
    const step = steps[event.key]
    if (!step) return
    event.preventDefault()
    const rtl = document.documentElement.dir === 'rtl' ? -1 : 1
    pick({ h: hue, s: clamp(s + step[0] * rtl), v: clamp(v + step[1]) })
  }

  return (
    <div className="omni-admin-color__picker" role="dialog" aria-label={t('admin.appearance.picker.label')}>
      <div
        className="omni-admin-color__area"
        style={{ '--omni-picker-hue': `hsl(${hue} 100% 50%)` }}
        role="slider"
        tabIndex={0}
        aria-label={t('admin.appearance.picker.area')}
        aria-valuetext={`${Math.round(s * 100)}%, ${Math.round(v * 100)}%`}
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId)
          fromPointer(event)
        }}
        onPointerMove={(event) => event.buttons === 1 && fromPointer(event)}
        onKeyDown={areaKeys}
      >
        <span className="omni-admin-color__thumb" style={{ left: `${s * 100}%`, top: `${(1 - v) * 100}%` }} aria-hidden="true" />
      </div>
      <input
        type="range"
        min="0"
        max="359"
        className="omni-admin-color__hue"
        aria-label={t('admin.appearance.picker.hue')}
        value={Math.round(hue)}
        onChange={(event) => {
          const h = Number(event.target.value)
          setHue(h)
          pick({ h, s, v })
        }}
      />
      <div className="omni-admin-color__values">
        <TextInput
          dir="ltr"
          aria-label={t('admin.appearance.picker.hex')}
          spellCheck={false}
          maxLength={7}
          value={text}
          onChange={(event) => {
            const value = event.target.value.trim()
            setText(value)
            if (isHex(value)) {
              setHue(hexToHsv(value).h)
              onPick(value.toUpperCase())
            }
          }}
        />
        <TextInput dir="ltr" aria-label={t('admin.appearance.picker.opacity')} value="100%" readOnly className="omni-admin-color__opacity" />
      </div>
      <span className="omni-admin-color__suggested">{t('admin.appearance.picker.suggested')}</span>
      <div className="omni-admin-color__swatches">
        {SUGGESTED_COLORS.map((color) => (
          <button
            key={color}
            type="button"
            className={`omni-admin-color__swatch ${isHex(hex) && hex.toUpperCase() === color ? 'is-selected' : ''}`}
            style={{ background: color }}
            aria-label={color}
            aria-pressed={isHex(hex) && hex.toUpperCase() === color}
            onClick={() => {
              setText(color)
              setHue(hexToHsv(color).h)
              onPick(color)
            }}
          />
        ))}
      </div>
    </div>
  )
}

function ColorField({ label, value, error, onChange }) {
  const { t } = useTranslation()
  const { open, toggle, rootRef, triggerRef } = usePopover({ focusSelector: '.omni-admin-color__area' })
  const shown = isHex(value) ? value : null

  return (
    <FormField label={label} error={error} className="omni-admin-color">
      {(id, describedBy) => (
        <div className="omni-admin-color__root" ref={rootRef}>
          <TextInput
            id={id}
            dir="ltr"
            spellCheck={false}
            autoComplete="off"
            maxLength={7}
            aria-describedby={describedBy}
            aria-invalid={error ? true : undefined}
            className={open ? 'is-open' : ''}
            value={value}
            onChange={(event) => onChange(event.target.value.trim())}
            prefix={
              <button
                ref={triggerRef}
                type="button"
                className={`omni-admin-color__chip ${shown ? '' : 'is-empty'}`}
                style={shown ? { background: shown } : undefined}
                aria-label={t('admin.appearance.picker.open', { name: label })}
                aria-expanded={open}
                onClick={toggle}
              />
            }
          />
          {open && <ColorPicker hex={value} onPick={onChange} />}
        </div>
      )}
    </FormField>
  )
}

export default ColorField
