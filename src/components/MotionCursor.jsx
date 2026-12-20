import { useEffect, useRef } from 'react'

const nativeControls = 'input, textarea, select, [contenteditable]:not([contenteditable="false"]), iframe, [aria-busy="true"]'

export default function MotionCursor() {
  const cursor = useRef(null)
  useEffect(() => {
    const pin = cursor.current
    const motion = matchMedia('(any-pointer: fine) and (prefers-reduced-motion: no-preference)')
    let x, y, lastMove, lastFrame, frame, active = false
    let dx = 0, dy = 0, compression = 0, velocity = 0, pressed = false

    function reset() {
      if (!active) return
      document.documentElement.classList.remove('motion-cursor')
      cancelAnimationFrame(frame)
      frame = lastFrame = lastMove = dx = dy = compression = velocity = 0
      active = pressed = false
    }

    // Position tracks the mouse exactly. Only the shape has inertia.
    function draw(now) {
      const dt = lastFrame ? Math.min(2, (now - lastFrame) / 16.67) : 1
      lastFrame = now
      const target = pressed ? 1 : 0
      velocity = (velocity + (target - compression) * .25 * dt) * .62 ** dt
      compression += velocity * dt
      const stretch = (Math.abs(dx) - Math.abs(dy)) * .12
      const angle = (dy - dx) * 10
      const sx = 1 + stretch + compression * .09
      const sy = 1 - stretch - compression * .24
      pin.style.transform = `translate3d(${x - 2}px,${y - 2}px,0) rotate(${angle}deg) scale(${sx},${sy})`
      dx *= .8 ** dt
      dy *= .8 ** dt
      const moving = Math.abs(dx) + Math.abs(dy) + Math.abs(target - compression) + Math.abs(velocity) > .002
      frame = moving ? requestAnimationFrame(draw) : 0
      if (!moving) lastFrame = 0
    }

    function track(event) {
      if (!motion.matches || event.pointerType !== 'mouse' || !pin.naturalWidth ||
          event.target.closest?.(nativeControls)) return reset()
      if (active && event.type === 'pointermove') {
        const elapsed = Math.max(4, event.timeStamp - lastMove)
        dx = Math.tanh((event.clientX - x) / elapsed / 1.6)
        dy = Math.tanh((event.clientY - y) / elapsed / 1.6)
      }
      x = event.clientX
      y = event.clientY
      lastMove = event.timeStamp
      if (event.type === 'pointerdown' && event.button === 0) {
        pressed = true
        velocity = .36
      } else if (!(event.buttons & 1)) pressed = false
      if (!active) {
        active = true
        pin.style.transform = `translate3d(${x - 2}px,${y - 2}px,0)`
        document.documentElement.classList.add('motion-cursor')
      }
      if (!frame) frame = requestAnimationFrame(draw)
    }

    const events = new AbortController()
    const options = { signal: events.signal, capture: true }
    for (const type of ['pointermove', 'pointerdown', 'pointerup', 'pointerover']) {
      document.addEventListener(type, track, options)
    }
    document.documentElement.addEventListener('pointerleave', reset, { signal: events.signal })
    document.addEventListener('pointercancel', reset, options)
    window.addEventListener('blur', reset, { signal: events.signal })
    motion.addEventListener('change', reset, options)
    return () => {
      events.abort()
      reset()
    }
  }, [])

  return <img ref={cursor} className="cursor-pin" src={import.meta.env.BASE_URL + 'Cursor.svg'} alt="" aria-hidden="true" />
}
