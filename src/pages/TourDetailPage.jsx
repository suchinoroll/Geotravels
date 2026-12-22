import { useEffect, useRef } from 'react'
import PageHero from '../components/PageHero'
import TourPhotos from '../components/TourPhotos'
import { tourFacts } from '../tourFacts'
import './TourDetailPage.css'
import { itinerary, excludesHotel } from '../itinerary'
import dictionary from '../itineraryTranslations.json'

const trailCurve = 'M26 0 C26 25 96 21 88 46 S12 73 74 100'

function ScheduleEntry({ entry, language }) {
  const source = entry.lines.join(' ')
  const translated = dictionary.translations[dictionary.keys[source]]?.[language]
  return <>
    {source && <p dir="auto">{translated || entry.lines.join('\n')}</p>}
    {entry.photos.length > 0 && <div className="route-images">
      {entry.photos.map((src, i) => <img key={i} src={src} alt="" loading="lazy" decoding="async"
        onError={event => { event.currentTarget.hidden = true }} />)}
    </div>}
  </>
}

const translations = {
  en: {
    overview: 'About this tour', route: 'Your route', notes: 'Before you go',
    hotel: 'Accommodation', included: 'Hotel stay included', absent: 'Not included',
    guide: 'Guides', sample: 'Sample names', transport: 'Transport',
    ask: 'Ask about dates', price: 'Price on request',
    hint: 'Share your preferred dates and group size. Ask us to confirm availability, the meeting point and the total price.',
    message: 'Hi, could you confirm availability and pricing for this tour?',
  },
  ka: {
    overview: 'ტურის შესახებ', route: 'მარშრუტი', notes: 'სასარგებლო ინფორმაცია',
    hotel: 'განთავსება', included: 'სასტუმროში განთავსება შედის ფასში', absent: 'არ შედის ფასში',
    guide: 'გიდები', sample: 'სახელები მაგალითისთვისაა მითითებული', transport: 'ტრანსპორტი',
    ask: 'თარიღების დაზუსტება', price: 'ფასი მოთხოვნისამებრ',
    hint: 'მოგვწერე სასურველი თარიღები და მგზავრების რაოდენობა. დაგიზუსტებთ თავისუფალ ადგილებს, შეხვედრის ადგილსა და მთლიან ღირებულებას.',
    message: 'გამარჯობა, მაინტერესებს ამ ტურის თარიღები და ღირებულება.',
  },
  ru: {
    overview: 'О туре', route: 'Маршрут', notes: 'Полезная информация',
    hotel: 'Проживание', included: 'Проживание в отеле включено', absent: 'Не входит в стоимость',
    guide: 'Гиды', sample: 'Имена приведены для примера', transport: 'Транспорт',
    ask: 'Уточнить даты', price: 'Цена по запросу',
    hint: 'Укажите желаемые даты и количество участников. Мы уточним наличие мест, место встречи и итоговую стоимость.',
    message: 'Здравствуйте! Подскажите, пожалуйста, доступные даты и стоимость этого тура.',
  },
  ar: {
    overview: 'عن الجولة', route: 'مسار الجولة', notes: 'قبل الانطلاق',
    hotel: 'الإقامة', included: 'الإقامة في الفندق مشمولة', absent: 'غير مشمول في السعر',
    guide: 'المرشدون', sample: 'الأسماء للتوضيح فقط', transport: 'النقل',
    ask: 'استفسر عن المواعيد', price: 'السعر عند الطلب',
    hint: 'أرسل لنا التواريخ التي تفضّلها وعدد المسافرين لنتحقق من التوافر ونؤكد لك مكان اللقاء والتكلفة الإجمالية.',
    message: 'مرحبًا، أودّ الاستفسار عن المواعيد المتاحة وتكلفة هذه الجولة.',
  },
}

export default function TourDetailPage({ tour, copy, image, language, labels, detailLabels, vehicle, contacts, onBack, car, hotel }) {
  const t = translations[language]
  const fullText = tour.fullText ?? tour.legacy?.text ?? ''
  const { intro, days } = itinerary(fullText)
  const dayLabel = { en: 'Day', ka: 'დღე', ru: 'День', ar: 'اليوم' }[language]
  const schedule = useRef(null)
  useEffect(() => {
    const list = schedule.current
    if (!list || !window.IntersectionObserver || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    // Reveal each stop once, just before it reaches the viewport.
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        entry.target.classList.add('stop-visible')
        entry.target.querySelector('animateMotion')?.beginElement?.()
        observer.unobserve(entry.target)
      }
    }, { rootMargin: '0px 0px 48px' })
    for (const stop of list.children) observer.observe(stop)
    return () => observer.disconnect()
  }, [tour.id, days.length])
  const hasIntro = intro.photos.length || (intro.lines.length && intro.lines.join(' ') !== copy.description)
  const title = copy.title || tour.translations.en?.title || copy.location || labels.location
  const facts = tourFacts(tour, copy, language, labels, vehicle)
  const stops = (copy.route || '').split(/\r?\n/).map(stop => stop.trim()).filter(Boolean)
  const [whatsapp, phone] = contacts
  const message = encodeURIComponent(t.message + '\n' + title)
  const guide = facts.find(fact => fact.icon === 'guide')
  const rows = [
    ...facts.filter(fact => ['region', 'person', 'calendar'].includes(fact.icon)),
  ]

  return <div className="tour-detail">
    <PageHero title={title} image={image}>
      <button type="button" className="listing-detail-back" onClick={onBack}>{language === 'ar' ? '→' : '←'} {detailLabels.back}</button>
    </PageHero>
    <div className="tour-layout">
      <div className="tour-story">
        <h2>{t.overview}</h2>
        {copy.description && <p>{copy.description}</p>}
        <dl className="tour-quick">{rows.map(row => <div key={row.heading}>
          <i className={`pill-icon ${row.icon}-icon`} aria-hidden="true" />
          <dt>{row.heading}</dt><dd>{row.value}</dd>
        </div>)}</dl>
        <TourPhotos tour={tour} car={car} vehicle={vehicle} hotel={hotel} guide={guide} language={language} t={t} />
        {!!hasIntro && !days.length && <ScheduleEntry entry={intro} language={language} />}
        {days.length > 0 ? <section><h2>{t.route}</h2>
          <ScheduleEntry entry={intro} language={language} />
          <ol ref={schedule} key={tour.id} className="tour-schedule">{days.map((day, index) => <li key={index}>
            <div className="route-trail" aria-hidden="true">
              {index < days.length - 1 && <svg viewBox="0 0 100 100" preserveAspectRatio="none">
                <path d={trailCurve} vectorEffect="non-scaling-stroke" />
                {/* A round travelling dot stays the same size even on tall photo days. */}
                <g className="trail-runner">
                  <animateMotion path={trailCurve} begin="indefinite" dur="1.35s" />
                  <circle r=".01" stroke="var(--paper)" strokeWidth="14" vectorEffect="non-scaling-stroke" />
                  <circle r=".01" stroke="var(--red)" strokeWidth="9" vectorEffect="non-scaling-stroke" />
                </g>
              </svg>}
              <span>{day.number}</span>
            </div>
            <h3>{dayLabel} {day.number}</h3>
            <ScheduleEntry entry={day} language={language} />
          </li>)}</ol>
        </section> : stops.length > 0 && <section><h2>{t.route}</h2>
          <ol>{stops.map((stop, index) => <li key={index}>{stop}</li>)}</ol>
        </section>}
        {copy.notes && <section><h2>{t.notes}</h2><p>{copy.notes}</p></section>}
      </div>
      <aside className="tour-enquiry">
        <small>{detailLabels.price.tour}</small>
        <strong>{Number(tour.price) > 0 ? <bdi>₾{tour.price}</bdi> : t.price}</strong>
        {excludesHotel(fullText) && <p>{t.hotel} · {t.absent}</p>}
        <p>{t.hint}</p>
        <a href={whatsapp.href + '?text=' + message} target="_blank" rel="noopener noreferrer">{t.ask} · WhatsApp</a>
        <a href={phone.href}><bdi>{phone.value}</bdi></a>
        <a href={'?page=contact&listing=' + encodeURIComponent(title)}>{t.ask}</a>
      </aside>
    </div>
  </div>
}
