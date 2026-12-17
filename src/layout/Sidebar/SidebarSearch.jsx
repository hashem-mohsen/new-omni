// =============================================================
// Sidebar search ("Search or jump to…  /")
// -------------------------------------------------------------
// Typing filters the menu below (logic in Sidebar.jsx).
// Keys:  Enter → jump to the first result
//        Esc   → clear and leave the box
//        "/" anywhere (outside a field) → focus the box (handled in Sidebar.jsx)
// Collapsed mode shows only the icon; clicking it expands + focuses.
// =============================================================
import { useTranslation } from 'react-i18next'
import Icon from '@/shared/components/Icon/Icon'
import IconButton from '@/shared/components/IconButton/IconButton'

function SidebarSearch({ collapsed, value, onChange, onSubmit, onOpen, inputRef, placeholder }) {
  const { t } = useTranslation()
  const label = placeholder ?? t('sidebar.search')

  if (collapsed) {
    return (
      <IconButton
        icon="search"
        iconSize={18}
        label={label}
        className="omni-sidebar__icon-btn"
        onClick={onOpen}
      />
    )
  }

  const handleKeyDown = (event) => {
    if (event.key === 'Enter') onSubmit()
    if (event.key === 'Escape') {
      onChange('')
      event.currentTarget.blur()
    }
  }

  return (
    // <label> makes a click anywhere in the box focus the input
    <label className="omni-sidebar__search">
      <Icon name="search" size={15} />
      <input
        ref={inputRef}
        type="text"
        role="searchbox"
        enterKeyHint="go"
        className="omni-sidebar__search-input"
        placeholder={label}
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={handleKeyDown}
      />
      {/* Hint hidden while typing to give the text more room */}
      {!value && <kbd className="omni-sidebar__kbd">/</kbd>}
    </label>
  )
}

export default SidebarSearch
