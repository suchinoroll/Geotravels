import { countLabel } from '../countLabel'
import PageHero from '../components/PageHero'

import { useMemo, useState } from 'react'

// A compact catalogue with filters that work directly on the currently available vehicles.
export default function VehiclesPage({ language, labels, vehicles, types, onBook }) {
  const [filters, setFilters] = useState({ brand: '', type: '' })
  const brands = [...new Set(vehicles.map((vehicle) => vehicle.brand))]
  const filtered = useMemo(() => vehicles.filter(vehicle =>
    (!filters.brand || vehicle.brand === filters.brand) &&
    (!filters.type || vehicle.type === filters.type)
  ), [filters, vehicles])
  const change = (field) => (event) => setFilters((current) => ({ ...current, [field]: event.target.value }))
  const followPointer = (event) => {
    const bounds = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - bounds.left) / bounds.width
    const y = (event.clientY - bounds.top) / bounds.height
    event.currentTarget.style.setProperty('--magnetic-x', `${(x - .5) * 14}px`)
    event.currentTarget.style.setProperty('--magnetic-y', `${(y - .5) * 14}px`)
    event.currentTarget.style.setProperty('--magnetic-tilt-x', `${(y - .5) * -4.4}deg`)
    event.currentTarget.style.setProperty('--magnetic-tilt-y', `${(x - .5) * 4.4}deg`)
    event.currentTarget.classList.add('is-magnetic')
  }
  const releasePointer = (event) => { event.currentTarget.classList.remove('is-magnetic'); ['--magnetic-x', '--magnetic-y', '--magnetic-tilt-x', '--magnetic-tilt-y'].forEach((property) => event.currentTarget.style.removeProperty(property)) }
  return <>
    <PageHero title={labels.title} intro={labels.intro} />
    <section className="vehicle-catalogue">
      <div className="vehicle-filter-bar">
        <label>{labels.brand}
          <select value={filters.brand} onChange={change('brand')}>
            <option value="">{labels.allBrands}</option>
            {brands.map(brand => <option key={brand} value={brand}>{brand}</option>)}
          </select>
        </label>
        <label>{labels.carType}
          <select value={filters.type} onChange={change('type')}>
            <option value="">{labels.allTypes}</option>
            {Object.entries(types).map(([id, name]) => <option key={id} value={id}>{name[language] ?? name.en}</option>)}
          </select>
        </label>
        <p aria-live="polite">{countLabel(language, 'vehicles', filtered.length)}</p>
      </div>
      {filtered.length ? <div className="vehicle-cards">{filtered.map((vehicle) => <article className="vehicle-card" key={vehicle.id} onMouseMove={followPointer} onMouseLeave={releasePointer}><div className="vehicle-image">{vehicle.image ? <img src={vehicle.image} alt={`${vehicle.brand} ${vehicle.model}`} loading="lazy" /> : <div className="vehicle-image-placeholder" />}</div><div className="vehicle-card-copy"><div className="vehicle-tags"><span>{labels.colors[vehicle.color]}</span></div><h2>{vehicle.brand}</h2><h3>{vehicle.model}</h3><div className="vehicle-details"><span>{countLabel(language, 'seats', vehicle.seats)}</span><strong>₾{vehicle.price}<small> {labels.perDay}</small></strong></div><button type="button" onClick={() => onBook?.(vehicle)}>{labels.request}</button></div></article>)}</div> : <p className="vehicle-empty">{labels.empty}</p>}</section>
  </>
}
