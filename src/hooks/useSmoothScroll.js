import { useEffect } from 'react'
import Lenis from 'lenis'
import { prefersReducedMotion } from '../utils/helpers'

let active = null // the running Lenis instance, if any

/**
 * Holds the page at height `y` for `ms` milliseconds (wheel, swipe, keys), then lets it scroll again.
 * Returns a function that releases it early.
 */
export function holdScroll(y, ms) {
  const root = document.documentElement
  if (active) {
    active.scrollTo(y, { immediate: true, force: true })
    active.stop()
  } else window.scrollTo({ top: y, behavior: 'instant' })
  root.classList.add('is-hold') // also ends a swipe that is still gliding on a phone
  const release = () => {
    clearTimeout(timer)
    root.classList.remove('is-hold')
    if (active) active.start()
  }
  const timer = setTimeout(release, ms)
  return release
}

/**
 * Lenis smooth scrolling for the whole page.
 * Starts only when `enabled` is true (after the intro unlocks the page)
 * and is skipped for visitors who prefer reduced motion.
 * Native scroll events still fire, so the calendar, timeline and reveal effects keep working.
 */
export default function useSmoothScroll(enabled) {
  useEffect(() => {
    if (!enabled || prefersReducedMotion()) return
    const lenis = new Lenis({
      autoRaf: true,
      lerp: 0.085,
      wheelMultiplier: 0.9,
      anchors: true,
    })
    active = lenis
    return () => {
      active = null
      lenis.destroy()
    }
  }, [enabled])
}
