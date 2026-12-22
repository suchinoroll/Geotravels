import { useState } from 'react'
import { siteRequest } from '../siteApi'
import PageHero from '../components/PageHero'

const contactIcon = `${import.meta.env.BASE_URL}icons/Contact.svg`

export default function ContactPage({ labels, details, language }) {
  const [status, setStatus] = useState('')
  const [send, pending, success, failure] = ({
    en: ['Send request','Sending…','Request sent.','Could not confirm delivery. Please contact us directly.'],
    ka: ['მოთხოვნის გაგზავნა','იგზავნება…','მოთხოვნა გაიგზავნა.','გაგზავნა ვერ დადასტურდა. დაგვიკავშირდით პირდაპირ.'],
    ru: ['Отправить заявку','Отправляем…','Заявка отправлена.','Не удалось подтвердить отправку. Свяжитесь с нами напрямую.'],
    ar: ['إرسال الطلب','جارٍ الإرسال…','تم إرسال الطلب.','تعذر تأكيد الإرسال. يرجى التواصل معنا مباشرة.'],
  })[language] ?? []
  // Fetch a fresh token at submit time, even if the form has been open for hours.
  const submit = async event => {
    event.preventDefault()
    if (status === 'pending') return
    const form = event.currentTarget
    const request = Object.fromEntries(new FormData(form))
    setStatus('pending')
    try {
      const { csrf } = await siteRequest('/contact')
      if (!csrf) throw new Error('Contact service unavailable')
      await siteRequest('/contact', { method: 'POST', csrf, body: request })
      form.reset()
      setStatus('success')
    } catch {
      setStatus('error')
    }
  }

  return <div className="contact-page">
    <PageHero title={labels.title} intro={labels.intro} />
    <section className="contact-panel">
      <aside className="contact-aside"><i style={{ '--contact-icon': `url("${contactIcon}")` }} aria-hidden="true" /><div><h2>{labels.asideTitle}</h2><p>{labels.asideText}</p></div><small>{labels.response}</small></aside>
      <form className="contact-form" onChange={() => { if (status !== 'pending') setStatus('') }} onSubmit={submit}><p className="eyebrow">{labels.formTitle}</p><div className="contact-detail-grid">{details.map((detail, index) => <a className="contact-detail" key={detail.href} href={detail.href} {...(detail.external ? { target: '_blank', rel: 'noreferrer' } : {})}><strong>{labels.details[index]}</strong><span>{detail.value}</span></a>)}</div><div className="contact-form-grid"><label>{labels.name}<input name="name" maxLength={150} required autoComplete="name" /></label><label>{labels.email}<input name="email" maxLength={254} required type="email" autoComplete="email" /></label></div><label>{labels.dates}<input name="dates" maxLength={255} /></label><label>{labels.message}<textarea name="message" defaultValue={new URLSearchParams(location.search).get('listing')?.slice(0, 200) ?? ''} maxLength={5000} required rows="5" /></label><button type="submit" disabled={status === 'pending'}>{status === 'pending' ? pending : send}<span>→</span></button><p className="contact-saved" role="status">{status === 'success' ? success : status === 'error' ? failure : ''}</p></form>
    </section>
  </div>
}
