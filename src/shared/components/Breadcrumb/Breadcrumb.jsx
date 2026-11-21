// =============================================================
// <Breadcrumb /> – "🏠 Dashboard / Engage / • Campaigns" pill
//   <Breadcrumb
//     label="Breadcrumb"
//     items={[
//       { label: 'Dashboard', to: '/', icon: 'house' },
//       { label: 'Engage' },                    // no `to` → plain text
//       { label: 'Campaigns' },                 // last item = current page (gold dot)
//     ]}
//   />
// Figma: pill with 15px padding on each side.
// =============================================================
import { Link } from 'react-router-dom'
import Icon from '@/shared/components/Icon/Icon'
import './Breadcrumb.scss'

function Breadcrumb({ items, label, className = '' }) {
  return (
    <nav className={`omni-breadcrumb ${className}`} aria-label={label}>
      <ol>
        {items.map((item, index) => {
          const current = index === items.length - 1
          const content = (
            <>
              {item.icon && <Icon name={item.icon} size={14} />}
              {item.label}
            </>
          )

          return (
            <li key={`${item.label}-${index}`} className={current ? 'is-current' : undefined}>
              {current ? (
                <span aria-current="page">{content}</span>
              ) : item.to ? (
                <Link to={item.to}>{content}</Link>
              ) : (
                <span>{content}</span>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

export default Breadcrumb
