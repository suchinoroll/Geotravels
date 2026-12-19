import { useEffect, useId, useRef, useState } from 'react'
import { tourFacts } from '../tourFacts'
import './TourTags.css'

export default function TourTags({ tour, copy, language, labels, vehicle, interactive }) {
  const [active, setActive] = useState(null)
  const id = useId()
  const row = useRef(null)
  useEffect(() => {
    if (active === null) return
    const dismiss = event => {
      if (!row.current?.contains(event.target)) setActive(null)
    }
    document.addEventListener('pointerdown', dismiss)
    return () => document.removeEventListener('pointerdown', dismiss)
  }, [active])
  const tags = tourFacts(tour, copy, language, labels, vehicle)

  return <div ref={row} className="tour-pill-row" onKeyDown={event => {
    if (event.key === 'Escape') setActive(null)
  }}>
    {tags.map(({ icon, label, heading, value }, index) => {
      const content = <><i className={`pill-icon ${icon}-icon`} aria-hidden="true" />{label}</>
      if (!interactive) return <span className="tour-pill" key={icon}>{content}</span>
      const open = active === index
      const tip = id + icon
      return <button type="button" key={icon} className="tour-pill tour-tag" aria-describedby={tip}
        onPointerEnter={event => { if (event.pointerType === 'mouse') setActive(index) }}
        onPointerLeave={event => { if (event.pointerType === 'mouse') setActive(null) }}
        onFocus={event => { if (event.currentTarget.matches(':focus-visible')) setActive(index) }}
        onBlur={() => setActive(null)}
        onClick={() => setActive(index)}>
        {content}
        <span id={tip} role="tooltip" className="tour-tag-tip" hidden={!open}>
          {heading}
          {icon !== 'hotel' && <b>{value}</b>}
        </span>
      </button>
    })}
  </div>
}
