// =============================================================
// <SearchInput /> – text field with a magnifier icon
//   <SearchInput value={query} onChange={setQuery} placeholder="Search campaigns" />
// onChange receives the string (not the event).
// size: md 40px (Figma 260×40, radius 8, padding-x 14, gap 10) | sm 36px
// `shortcut` shows a hint chip at the end (e.g. "⌘ K").
// =============================================================
import Icon from '@/shared/components/Icon/Icon'
import './SearchInput.scss'

function SearchInput({ value, onChange, placeholder, label, size = 'md', shortcut, className = '', ...rest }) {
  return (
    <label className={`omni-search-input omni-search-input--${size} ${className}`}>
      <Icon name="search" size={15} />
      <input
        type="search"
        value={value}
        placeholder={placeholder}
        aria-label={label ?? placeholder}
        onChange={(event) => onChange(event.target.value)}
        {...rest}
      />
      {shortcut && <kbd aria-hidden="true">{shortcut}</kbd>}
    </label>
  )
}

export default SearchInput
