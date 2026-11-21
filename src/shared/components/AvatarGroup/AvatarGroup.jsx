// =============================================================
// <AvatarGroup /> – overlapping avatars + "+N"
//   <AvatarGroup people={[{ name: 'Sara Hassan', color: 'indigo' }, …]} max={3} />
// Hovering an avatar shows the name (native title). The whole group is
// announced as one list of names for screen readers.
// =============================================================
import Avatar from '@/shared/components/Avatar/Avatar'
import './AvatarGroup.scss'

function AvatarGroup({ people, max = 3, size = 24, className = '' }) {
  const shown = people.slice(0, max)
  const extra = people.length - shown.length

  return (
    <span
      className={`omni-avatar-group ${className}`}
      style={{ '--omni-group-size': `${size}px` }}
      role="img"
      aria-label={people.map((person) => person.name).join(', ')}
    >
      {shown.map((person) => (
        <Avatar key={person.name} name={person.name} color={person.color} size={size} />
      ))}
      {extra > 0 && (
        <span className="omni-avatar-group__more" title={people.slice(max).map((person) => person.name).join(', ')}>
          +{extra}
        </span>
      )}
    </span>
  )
}

export default AvatarGroup
