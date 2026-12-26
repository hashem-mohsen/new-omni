// =============================================================
// Website › Pages – helpers
//   LEGAL_PAGES            the two fixed pages: { slug, key, icon }
//   slugify(title)         "About us" → "about-us" (letters of any language kept)
//   pageExcerpt(html)      plain text of the content, first ~90 characters
//   sanitizeHtml(html)     drops scripts, event handlers and javascript: links
//                          before content is put in the editor
//   mediaUrl(file)         uploaded file name → /media/<file> on the backend
//   pageUrl(slug)          public link of a page → <site>/view/<slug>
//   COVER_TYPES / COVER_MAX_SIZE   cover image rules (PNG or JPG, up to 200 KB)
// =============================================================
import { API_BASE_URL } from '@/config/app.config'

export const LEGAL_PAGES = [
  { slug: 'privacy-policy', key: 'privacy', icon: 'shield' },
  { slug: 'terms-and-conditions', key: 'terms', icon: 'file-text' },
]

export const COVER_TYPES = ['image/png', 'image/jpeg']
export const COVER_MAX_SIZE = 200 * 1024

export function slugify(title) {
  return title
    .trim()
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '')
}

export function pageExcerpt(html, max = 90) {
  const text = new DOMParser().parseFromString(html || '', 'text/html').body.textContent.replace(/\s+/g, ' ').trim()
  return text.length > max ? `${text.slice(0, max - 1)}…` : text
}

const BLOCKED_TAGS = 'script, style, iframe, object, embed, link, meta, base, form'

export function sanitizeHtml(html) {
  const doc = new DOMParser().parseFromString(html || '', 'text/html')
  doc.querySelectorAll(BLOCKED_TAGS).forEach((node) => node.remove())
  doc.body.querySelectorAll('*').forEach((node) => {
    for (const attribute of [...node.attributes]) {
      const name = attribute.name.toLowerCase()
      const value = attribute.value.trim().toLowerCase()
      if (name.startsWith('on')) node.removeAttribute(attribute.name)
      else if ((name === 'href' || name === 'src') && value.startsWith('javascript:')) node.removeAttribute(attribute.name)
    }
  })
  return doc.body.innerHTML
}

export const mediaUrl = (file) => (file ? `${API_BASE_URL}/media/${encodeURIComponent(file)}` : '')

export const pageUrl = (slug) => new URL(`/view/${slug}`, API_BASE_URL || window.location.origin).href
