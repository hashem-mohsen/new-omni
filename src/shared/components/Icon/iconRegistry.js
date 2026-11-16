// =============================================================
// Icon registry – loads every SVG in src/assets/icons automatically
// -------------------------------------------------------------
// File name = icon name:   assets/icons/home.svg  →  <Icon name="home" />
// To add / replace an icon: drop the SVG file in that folder. No code changes.
//
// Every SVG is cleaned once at load time so it behaves like a font icon:
//   - width/height removed  → size is controlled by the <Icon size> prop
//   - fill/stroke colors → currentColor → icon takes the text color,
//     so it follows hover/active states and light/dark mode for free.
//   (Note: multi-color icons would become single-color – fine for UI icons.)
// =============================================================

// Vite reads all SVG files as raw text at build time
const files = import.meta.glob('/src/assets/icons/*.svg', {
  query: '?raw',
  import: 'default',
  eager: true,
})

// Make an exported SVG (e.g. from Figma) size- and color-neutral
function normalizeSvg(svg) {
  return svg
    .replace(/<svg[^>]*>/, (tag) => tag.replace(/\s(width|height)="[^"]*"/g, ''))
    .replace(/(fill|stroke)="(?!none|currentColor)[^"]*"/g, '$1="currentColor"')
}

// "/src/assets/icons/home.svg" → "home"
const fileToName = (path) => path.split('/').pop().replace('.svg', '')

export const ICONS = Object.fromEntries(
  Object.entries(files).map(([path, svg]) => [fileToName(path), normalizeSvg(svg)]),
)

export const ICON_NAMES = Object.keys(ICONS)
