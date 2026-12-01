/* Small shared helpers (same behaviour as the original inline script) */

/* global __ASSET_VERSIONS__ */

/** URL of a file in /public. Its ?v= is made from the file's content (vite.config.js), so a replaced file is fetched again. */
export const asset = (path) => `${import.meta.env.BASE_URL}${path}?v=${__ASSET_VERSIONS__[path] || '1'}`

export const clamp = (v) => Math.max(0, Math.min(1, v))

export function buzz(ms) {
  try {
    if (navigator.vibrate) navigator.vibrate(ms)
  } catch {
    /* vibration not supported */
  }
}

/** Visitor asked for reduced motion: everything is shown in its final state */
export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion:reduce)').matches

export const hasIO = () => typeof window !== 'undefined' && 'IntersectionObserver' in window

/* personal invitation link: ?g=Sharma%20Family → "Sharma Family" (empty without ?g=) */
export function getGuestName() {
  if (typeof window === 'undefined') return ''
  const name = (new URLSearchParams(window.location.search).get('g') || '').trim().replace(/\s+/g, ' ').slice(0, 60)
  /* ?g=yogesh → "Yogesh": first letter of every word in capitals, the rest as typed */
  return name.replace(/(^|\s)(\S)/g, (m, sp, ch) => sp + ch.toUpperCase())
}
