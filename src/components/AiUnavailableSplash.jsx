import { useEffect } from 'react'

const unavailableIcon = `${import.meta.env.BASE_URL}icons/Ai unavailable splash.svg`

const copy = {
  en: { eyebrow: 'GeoTravels AI', title: 'Our travel assistant is temporarily unavailable.', body: 'Please try again later.', close: 'Close' },
  ka: { eyebrow: 'GeoTravels AI', title: 'ჩვენი მოგზაურობის ასისტენტი დროებით მიუწვდომელია.', body: 'სცადე მოგვიანებით.', close: 'დახურვა' },
  ru: { eyebrow: 'GeoTravels AI', title: 'Наш помощник по планированию поездок временно недоступен.', body: 'Попробуйте ещё раз позже.', close: 'Закрыть' },
  ar: { eyebrow: 'GeoTravels AI', title: 'مساعد السفر غير متاح حاليًا.', body: 'يرجى المحاولة مرة أخرى لاحقًا.', close: 'إغلاق' },
}

// Temporary availability screen. It avoids implying that a working AI service exists.
export default function AiUnavailableSplash({ language, onClose }) {
  const text = copy[language] ?? copy.en

  useEffect(() => {
    const closeOnEscape = (event) => event.key === 'Escape' && onClose()
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [onClose])

  return <section className="ai-unavailable" role="dialog" aria-modal="true" aria-labelledby="ai-unavailable-title" onMouseDown={(event) => event.currentTarget === event.target && onClose()}>
    <div className="ai-unavailable-card">
      <button className="ai-close" type="button" onClick={onClose}>{text.close}</button>
      <div className="ai-unavailable-mark"><img src={unavailableIcon} alt="" /></div>
      <p className="eyebrow">{text.eyebrow}</p>
      <h2 id="ai-unavailable-title">{text.title}</h2>
      <p>{text.body}</p>
    </div>
  </section>
}
