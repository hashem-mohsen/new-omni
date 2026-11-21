// =============================================================
// Sidebar menu structure (data only – no JSX)
// -------------------------------------------------------------
// To add / reorder / remove an item, edit this file only.
//   id        → translation key "sidebar.nav.<id>" (label)
//   icon      → file name in src/assets/icons
//   dot       → dot color when the sidebar is collapsed and the item has a count
//   shortcut  → keyboard hint shown in the collapsed tooltip
//   arrow     → shows ">" (Campaigns – no action yet)
//   children  → sub-items (ids), shown as a submenu / hover flyout
//   path      → route the item opens (items without one only highlight for now)
// Section `title` → translation key "sidebar.sections.<title>"
// =============================================================
export const SIDEBAR_MENU = [
  {
    id: 'main',
    items: [
      { id: 'home', icon: 'home', path: '/' },
      { id: 'inbox', icon: 'inbox', path: '/inbox', dot: 'brand', shortcut: 'C+H' },
      { id: 'agent', icon: 'user', path: '/agents' },
      { id: 'calls', icon: 'calls' },
      { id: 'contacts', icon: 'contacts' },
    ],
  },
  {
    id: 'engage',
    title: 'engage',
    items: [
      { id: 'campaigns', icon: 'campaigns', path: '/campaigns', arrow: true },
      {
        id: 'automation',
        icon: 'automation',
        defaultOpen: true,
        children: ['flows', 'chatbots', 'callFlows', 'whatsappForms', 'commentToDm'],
      },
      { id: 'reports', icon: 'reports' },
    ],
  },
  {
    id: 'configure',
    title: 'configure',
    items: [
      { id: 'channels', icon: 'channels', dot: 'warning' },
      { id: 'developers', icon: 'developers' },
      { id: 'settings', icon: 'settings' },
    ],
  },
]
