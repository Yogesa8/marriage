import { useEffect, useState } from 'react'
import { hasIO, prefersReducedMotion } from '../utils/helpers'

/**
 * True once the element scrolls into view (same rule as the original `.rv` observer: rootMargin 0 0 -10% 0),
 * false again when it is scrolled back out through the bottom of the screen, so the effect replays in reverse.
 * Leaving through the top (scrolling on down) keeps it shown.
 */
export default function useInView(ref, rootMargin = '0px 0px -10% 0px') {
  const [still] = useState(() => prefersReducedMotion() || !hasIO())
  const [inView, setInView] = useState(still)

  useEffect(() => {
    const el = ref.current
    if (still || !el) return
    const show = new IntersectionObserver(
      (entries) => {
        if (entries.at(-1).isIntersecting) setInView(true)
      },
      { rootMargin },
    )
    /* a little lower than the line above, so the element cannot flicker between the two */
    const hide = new IntersectionObserver(
      (entries) => {
        const e = entries.at(-1)
        if (!e.isIntersecting && e.boundingClientRect.top > 0) setInView(false)
      },
      { rootMargin: '0px 0px -3% 0px' },
    )
    show.observe(el)
    hide.observe(el)
    return () => {
      show.disconnect()
      hide.disconnect()
    }
  }, [ref, still, rootMargin])

  return inView
}
