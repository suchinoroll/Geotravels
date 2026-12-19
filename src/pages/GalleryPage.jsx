import { countLabel } from '../countLabel'
import PageHero from '../components/PageHero'

import { useEffect, useRef } from 'react'

// App supplies the filenames returned live by the previous GeoTravels gallery API.
export default function GalleryPage({ language, labels, images, loading, imageBase }) {
  const gridRef = useRef(null)

  // Each image opens only once it has entered the viewport, instead of animating off-screen at page load.
  useEffect(() => {
    const cards = [...(gridRef.current?.querySelectorAll('.gallery-item') ?? [])]
    if (!cards.length) return undefined
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return
        entry.target.classList.add('is-visible')
        observer.unobserve(entry.target)
      })
    }, { threshold: 0.08, rootMargin: '0px 0px 16% 0px' })
    cards.forEach((card) => observer.observe(card))
    return () => observer.disconnect()
  }, [images])

  return <>
    <PageHero title={labels.title} intro={labels.intro}>
      {!loading && images.length > 0 && <div className="gallery-count">{countLabel(language, 'photos', images.length)}</div>}
    </PageHero>
    <section className="gallery-catalogue" aria-live="polite">
      {loading ? <p className="tour-empty">{labels.loading}</p> : images.length ? <div className="gallery-grid" ref={gridRef}>{images.map((filename, index) => <figure className={`gallery-item gallery-item-${(index % 7) + 1}`} style={{ '--entry-delay': `${(index % 5) * 82}ms` }} key={filename}><img src={`${imageBase}${encodeURIComponent(filename)}`} alt={`${labels.image} ${index + 1}`} loading={index < 4 ? 'eager' : 'lazy'} decoding="async" /><figcaption><span>{String(index + 1).padStart(2, '0')}</span><i>GeoTravels</i></figcaption></figure>)}</div> : <p className="tour-empty">{labels.empty}</p>}
    </section>
  </>
}
