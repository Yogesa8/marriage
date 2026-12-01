import { useEffect, useRef, useState } from 'react'
import { isTheDay } from '../utils/day'
import { prefersReducedMotion } from '../utils/helpers'

/*
 * Party poppers: confetti shoots from both bottom corners on the celebration day.
 * Plays once when the intro is over, or at midnight if the page is already open.
 */

const COLORS = ['#f3dcae', '#d9b27a', '#c8102e', '#ff6f91', '#fff4ec', '#ffb703']
const BURSTS_MS = [0, 650, 1400, 2300, 3300] // when each pair of poppers goes off
const PER_CORNER = 55
const LIFE_MS = 3800 // how long one piece of confetti stays
const DRAG = 2.2

const rand = (a, b) => a + Math.random() * (b - a)

/* one popper: side 1 = bottom left, -1 = bottom right */
function burst(side, w, h, born) {
  return Array.from({ length: PER_CORNER }, () => ({
    born,
    x: side > 0 ? 0 : w,
    y: h,
    vx: side * w * DRAG * rand(0.08, 0.85),
    vy: -h * DRAG * rand(0.35, 0.95),
    size: rand(6, 12),
    angle: rand(0, Math.PI * 2),
    spin: rand(-9, 9),
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
  }))
}

export default function Poppers({ ready }) {
  const canvasRef = useRef(null)
  const [today, setToday] = useState(isTheDay)
  const [finished, setFinished] = useState(false)
  const [still] = useState(prefersReducedMotion)

  /* a page left open overnight notices the day has started */
  useEffect(() => {
    const id = setInterval(() => setToday(isTheDay()), 1000)
    return () => clearInterval(id)
  }, [])

  const show = ready && today && !finished && !still

  useEffect(() => {
    if (!show) return
    const cv = canvasRef.current
    const g = cv.getContext('2d')
    const w = window.innerWidth
    const h = window.innerHeight
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    cv.width = Math.round(w * dpr)
    cv.height = Math.round(h * dpr)
    g.scale(dpr, dpr)

    let pieces = []
    let next = 0
    let t0 = 0
    let last = 0
    let raf = 0

    const frame = (now) => {
      if (!t0) t0 = last = now
      const t = now - t0
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      while (next < BURSTS_MS.length && t >= BURSTS_MS[next]) {
        pieces.push(...burst(1, w, h, t), ...burst(-1, w, h, t))
        next++
      }
      pieces = pieces.filter((p) => t - p.born < LIFE_MS)
      g.clearRect(0, 0, w, h)
      const slow = Math.exp(-DRAG * dt)
      for (const p of pieces) {
        p.vx *= slow
        p.vy = p.vy * slow + h * 0.3 * DRAG * dt // gravity
        p.x += p.vx * dt
        p.y += p.vy * dt
        p.angle += p.spin * dt
        g.save()
        g.globalAlpha = Math.min(1, (LIFE_MS - (t - p.born)) / 900)
        g.translate(p.x, p.y)
        g.rotate(p.angle)
        g.fillStyle = p.color
        /* the changing height makes the paper look like it is tumbling */
        g.fillRect(-p.size / 2, -p.size / 4, p.size, (p.size / 2) * Math.abs(Math.cos(p.angle * 1.7)) + 1)
        g.restore()
      }
      if (next < BURSTS_MS.length || pieces.length) raf = requestAnimationFrame(frame)
      else setFinished(true)
    }
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [show])

  return show ? <canvas ref={canvasRef} className="poppers" aria-hidden="true" /> : null
}
