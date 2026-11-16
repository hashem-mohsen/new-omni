// =============================================================
// <Avatar /> – user picture, or initials when there is no picture
// -------------------------------------------------------------
// Usage:
//   <Avatar name="Sara Hassan" />                 → "SH" circle (30px – Figma)
//   <Avatar name="Sara Hassan" src={photoUrl} />  → photo
//   <Avatar name="Sara Hassan" size={40} />
// =============================================================
import './Avatar.scss'

// "Sara Hassan" → "SH", "Omar" → "O"
function getInitials(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase()
}

function Avatar({ name, src, size = 30, className = '' }) {
  return (
    <span
      className={`omni-avatar ${className}`}
      style={{ '--omni-avatar-size': `${size}px` }}
      title={name}
    >
      {src ? <img src={src} alt={name} /> : <span aria-hidden="true">{getInitials(name)}</span>}
    </span>
  )
}

export default Avatar
