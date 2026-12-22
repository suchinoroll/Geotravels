import { useRef } from 'react'

// Shared public header stays mounted while public pages change.
// The AI control deliberately opens an availability notice until the assistant is connected.
const asset = (path) => `${import.meta.env.BASE_URL}${path}`

export default function SiteHeader({ active, handoff, language, languageOptions, navigation, labels, pressId, onNavigate, onLanguageChange, onHome, onAiOpen }) {
  const menu = useRef(null)
  const menuLabel = { en: 'Menu', ka: 'მენიუ', ru: 'Меню', ar: 'القائمة' }[language]
  const items = navigation.map(([label, icon], index) => {
    const isActive = active === label
    const isLeaving = handoff?.from === label
    const isArriving = handoff?.to === label
    const fromIndex = navigation.findIndex(([item]) => item === handoff?.from)
    const toIndex = navigation.findIndex(([item]) => item === handoff?.to)
    const direction = toIndex > fromIndex ? 1 : -1
    const stateClass = `${isActive ? ' active' : ''}${isLeaving ? ' handoff-leaving' : ''}${isArriving ? ' handoff-arriving' : ''}`
    const offset = direction * 7
    return <button type="button" key={label} className={`nav-item${stateClass}`} style={{ '--handoff-out': `${offset}px`, '--handoff-in': `${-offset}px`, '--handoff-settle': `${direction * 2}px`, '--handoff-recoil': `${-direction}px`, '--handoff-label': `${direction * 2}px`, '--handoff-label-in': `${-direction * 2}px`, '--energy-x': `${direction * 13}px` }} aria-current={isActive ? 'page' : undefined} onClick={() => {
      menu.current?.hidePopover?.()
      onNavigate(label)
    }}>
      <i key={(isLeaving || isArriving) ? `${label}-${pressId}` : label} className="nav-icon" style={{ '--icon': `url("${asset(`icons/${icon}`)}")` }} aria-hidden="true" />
      <span>{labels[index]}</span>
    </button>
  })
  return <header className="site-header">
    <a className="brand" href="#top" onClick={onHome} aria-label="GeoTravels home"><img src={asset('icons/geotravels_logo.svg')} alt="GeoTravels" /></a>
    <div className="header-controls"><nav className="nav-pill" aria-label={menuLabel}>{items}</nav>
      <button className="menu-toggle" type="button" popoverTarget="site-menu" aria-label={menuLabel}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h12" /></svg>
      </button>
      <nav ref={menu} id="site-menu" popover="auto" aria-label={menuLabel}>{items}</nav>
      <select className="site-language" value={language} onChange={(event) => onLanguageChange(event.target.value)} aria-label="Site language">{languageOptions.map(([code, label]) => <option key={code} value={code}>{label}</option>)}</select><button className="ai-launcher" type="button" onClick={onAiOpen} aria-label="Open GeoTravels AI availability notice" title="GeoTravels AI">
      <i style={{ '--icon': `url("${asset('icons/Ai.svg')}")` }} aria-hidden="true" />
    </button></div>
  </header>
}
