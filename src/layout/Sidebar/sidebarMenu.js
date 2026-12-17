// =============================================================
// Sidebar menu structure (data only – no JSX)
// -------------------------------------------------------------
// To add / reorder / remove an item, edit this file only.
//   id        → translation key "sidebar.nav.<id>" (label)
//   icon      → file name in src/assets/icons
//   badge     → count badge tone: 'neutral' (gray), default is gold
//   shortcut  → keyboard hint shown in the collapsed tooltip
//   children  → sub-items { id, path? }, shown as a submenu / hover flyout.
//               Collapsed, a group shows a small dot next to its icon.
//               Only one submenu is open at a time (accordion).
//   path      → route the item opens (items without one only highlight for now)
// Section `title` → translation key "sidebar.sections.<title>"
// =============================================================
export const SIDEBAR_MENU = [
  {
    id: 'main',
    items: [
      { id: 'home', icon: 'home', path: '/dashboard' },
      { id: 'inbox', icon: 'inbox', path: '/inbox', shortcut: 'C+H' },
      { id: 'agent', icon: 'headset', path: '/agents' },
      { id: 'contacts', icon: 'contacts', path: '/contacts' },
      { id: 'tasks', icon: 'tasks', path: '/tasks' },
      {
        id: 'calls',
        icon: 'calls',
        children: [
          { id: 'callLogs', path: '/calls/logs' },
          { id: 'callFlows', path: '/calls/flows' },
          { id: 'callSettings', path: '/calls/settings' },
        ],
      },
    ],
  },
  {
    id: 'engage',
    title: 'engage',
    items: [
      {
        id: 'campaigns',
        icon: 'campaigns',
        children: [
          { id: 'allCampaigns', path: '/campaigns' },
          { id: 'ads', path: '/campaigns/ads' },
          { id: 'messageTemplates', path: '/campaigns/templates' },
          { id: 'whatsappForms', path: '/campaigns/forms' },
        ],
      },
      {
        id: 'automation',
        icon: 'automation',
        children: [
          { id: 'flows', path: '/automation/flows' },
          { id: 'chatbots', path: '/automation/chatbots' },
          { id: 'commentToDm', path: '/automation/comment-to-dm' },
          { id: 'templateLibrary', path: '/automation/templates' },
        ],
      },
      { id: 'reports', icon: 'reports', path: '/reports' },
    ],
  },
  {
    id: 'configure',
    title: 'configure',
    items: [
      { id: 'channels', icon: 'channels', path: '/channels', badge: 'neutral' },
      { id: 'integrations', icon: 'integrations', path: '/integrations' },
      { id: 'settings', icon: 'settings', path: '/settings' },
    ],
  },
]

// Every item and sub-item of a menu in one flat list
// (the admin panel passes its own menu – features/admin/adminMenu.js)
export const flattenMenu = (menu) =>
  menu.flatMap((section) => section.items.flatMap((item) => [item, ...(item.children ?? [])]))

// The parent id of a sub-item (null for top-level items)
export function getParentId(id, menu = SIDEBAR_MENU) {
  for (const section of menu) {
    const parent = section.items.find((item) => item.children?.some((child) => child.id === id))
    if (parent) return parent.id
  }
  return null
}
