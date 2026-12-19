import PageHero from '../components/PageHero'

import { useState } from 'react'

const contactIcon = `${import.meta.env.BASE_URL}icons/Contact.svg`

// Requests are retained locally until a delivery integration (email/CRM) is connected.
export default function ContactPage({ labels, details }) {
  const [saved, setSaved] = useState(false)
  const submit = (event) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const request = { id: Date.now(), name: form.get('name'), email: form.get('email'), dates: form.get('dates'), message: form.get('message'), createdAt: new Date().toISOString() }
    const previous = JSON.parse(localStorage.getItem('geotravels-contact-requests') || '[]')
    localStorage.setItem('geotravels-contact-requests', JSON.stringify([...previous, request]))
    event.currentTarget.reset()
    setSaved(true)
  }

  return <div className="contact-page">
    <PageHero title={labels.title} intro={labels.intro} />
    <section className="contact-panel">
      <aside className="contact-aside"><i style={{ '--contact-icon': `url("${contactIcon}")` }} aria-hidden="true" /><div><h2>{labels.asideTitle}</h2><p>{labels.asideText}</p></div><small>{labels.response}</small></aside>
      <form className="contact-form" onSubmit={submit}><p className="eyebrow">{labels.formTitle}</p><div className="contact-detail-grid">{details.map((detail, index) => <a className="contact-detail" key={detail.href} href={detail.href} {...(detail.external ? { target: '_blank', rel: 'noreferrer' } : {})}><strong>{labels.details[index]}</strong><span>{detail.value}</span></a>)}</div><div className="contact-form-grid"><label>{labels.name}<input name="name" required autoComplete="name" /></label><label>{labels.email}<input name="email" required type="email" autoComplete="email" /></label></div><label>{labels.dates}<input name="dates" /></label><label>{labels.message}<textarea name="message" required rows="5" /></label><button type="submit">{labels.send}<span>→</span></button>{saved && <p className="contact-saved" role="status">{labels.saved}</p>}</form>
    </section>
  </div>
}
