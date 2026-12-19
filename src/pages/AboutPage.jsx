import PageHero from '../components/PageHero'

import { useEffect, useRef } from 'react'

const fallbackImage = 'https://images.unsplash.com/photo-1610369125501-2957722c5d67?auto=format&fit=crop&w=1600&q=84&fm=webp'

// A standalone story page, using the editable About copy already managed in the content editor.
export default function AboutPage({ labels, copy, ui, image }) {
  const pageRef = useRef(null)
  useEffect(() => {
    const items = [...(pageRef.current?.querySelectorAll('[data-about-reveal]') ?? [])]
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (!entry.isIntersecting) return
      entry.target.classList.add('is-visible')
      observer.unobserve(entry.target)
    }), { threshold: .14, rootMargin: '0px 0px 8% 0px' })
    items.forEach((item) => observer.observe(item))
    return () => observer.disconnect()
  }, [])

  return <div className="about-page" ref={pageRef}>
    <PageHero title={labels.title} />
    <section className="about-story" data-about-reveal>
      <div className="about-story-media"><img src={image || fallbackImage} alt="Georgia" loading="eager" /></div>
      <div className="about-story-copy"><p className="eyebrow">{labels.story}</p><h2>{labels.promise}<span>.</span></h2><p className="about-story-lead">{ui.aboutText}</p><p>{copy.aboutIntro}</p></div>
    </section>
    <section className="about-values" data-about-reveal>
      <p className="about-values-note">{labels.note}</p>
      <div className="about-value-grid">{labels.values.map((value, index) => <article className="about-value" key={value}><span>0{index + 1}</span><h2>{value}</h2><p>{labels.valueText[index]}</p></article>)}</div>
    </section>
  </div>
}
