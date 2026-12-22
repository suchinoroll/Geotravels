import { useEffect, useRef } from 'react'

const nativeControls = 'input, textarea, select, [contenteditable]:not([contenteditable="false"]), iframe, [aria-busy="true"]'

export default function MotionCursor() {
  const cursor = useRef(null)
  useEffect(() => {
    const pin = cursor.current
    const motion = matchMedia('(any-pointer: fine) and (prefers-reduced-motion: no-preference)')
    let x, y, lastMove, lastFrame, frame, active = false
    let dx = 0, dy = 0
    let stretch = 0, stretchVelocity = 0
    let squash = 0, squashVelocity = 0
    let pressed = false

    function reset() {
      if (!active) return
      document.documentElement.classList.remove('motion-cursor')
      cancelAnimationFrame(frame)
      frame = lastFrame = lastMove = dx = dy = 0
      stretch = stretchVelocity = squash = squashVelocity = 0
      active = pressed = false
    }

    // The cursor position stays exact while a spring-driven squash/stretch follows its motion.
    function draw(now) {
      const dt = lastFrame ? Math.min(2, (now - lastFrame) / 16.67) : 1
      lastFrame = now

      const speed = Math.min(1, Math.abs(dx) + Math.abs(dy))
      const targetStretch = speed * .28
      stretchVelocity = (stretchVelocity + (targetStretch - stretch) * .28 * dt) * .72 ** dt
      stretch += stretchVelocity * dt

      const targetSquash = pressed ? 1 : 0
      squashVelocity = (squashVelocity + (targetSquash - squash) * .24 * dt) * .64 ** dt
      squash += squashVelocity * dt

      const angle = Math.max(-18, Math.min(18, (dx - dy) * 18))
      const sx = 1 + stretch + squash * .12
      const sy = 1 - stretch - squash * .28
      pin.style.transform = `translate3d(${x - 2}px,${y - 2}px,0) rotate(${angle}deg) scale(${sx},${sy})`

      dx *= .76 ** dt
      dy *= .76 ** dt
      const moving = Math.abs(dx) + Math.abs(dy) + Math.abs(targetStretch - stretch)
        + Math.abs(stretchVelocity) + Math.abs(targetSquash - squash) + Math.abs(squashVelocity) > .002
      frame = moving ? requestAnimationFrame(draw) : 0
      if (!moving) {
        lastFrame = 0
        pin.style.transform = `translate3d(${x - 2}px,${y - 2}px,0) rotate(0deg) scale(1,1)`
      }
    }

    function track(event) {
      if (!motion.matches || event.pointerType !== 'mouse' || !pin.naturalWidth ||
          event.target.closest?.(nativeControls)) return reset()
      if (active && event.type === 'pointermove') {
        const elapsed = Math.max(4, event.timeStamp - lastMove)
        dx = dx * .28 + Math.tanh((event.clientX - x) / elapsed / 1.2) * .72
        dy = dy * .28 + Math.tanh((event.clientY - y) / elapsed / 1.2) * .72
      }
      x = event.clientX
      y = event.clientY
      lastMove = event.timeStamp
      if (event.type === 'pointerdown' && event.button === 0) {
        pressed = true
        squashVelocity = .16
        stretchVelocity = -.04
      } else if (!(event.buttons & 1)) {
        if (pressed) squashVelocity = -.12
        pressed = false
      }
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
