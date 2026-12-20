import { useState } from 'react'

const examples = {
  car: '1503376780353-7e6692767b70',
  suv: '1533473359331-0135ef1b58bf',
  minivan: '1527786356703-4b100091cd2c',
  bus: '1544620347-c4fd4a3d5957',
  hotels: ['1566073771259-6a8506099945', '1542314831-068cd1dbfeeb', '1445019980597-93fa8acb246c'],
  portraits: ['1494790108377-be9c29b29330', '1500648767791-00dcc994a43e', '1534528741775-53994a69daeb', '1506794778202-cad84cf45f1d'],
}
const sampleLabel = { en: 'Example', ka: 'მაგალითი', ru: 'Пример', ar: 'مثال' }

function Photo({ src, example, language, title, name, detail, icon }) {
  const [failed, setFailed] = useState(null)
  const photo = src || (example && `https://images.unsplash.com/photo-${example}?w=720&h=600&fit=crop&crop=faces&auto=format&q=80`)
  return <figure className="tour-photo">
    {photo && photo !== failed
      ? <img src={photo} loading="lazy" alt="" onError={() => setFailed(photo)} />
      : <i className={`pill-icon ${icon}-icon`} aria-hidden="true" />}
    {example && !src && <small>{sampleLabel[language]}</small>}
    <figcaption><span>{title}</span><strong>{name}</strong>{detail && <span>{detail}</span>}</figcaption>
  </figure>
}

export default function TourPhotos({ tour, car, vehicle, hotel, guide, language, t }) {
  const index = Math.abs(Number(tour.id) || 0)
  const stay = hotel?.translations?.[language] || hotel?.translations?.en
  const missing = [!vehicle && t.transport, !tour.hotel && t.hotel, !guide && t.guide].filter(Boolean)
  return <>
    <div className="tour-photos">
      {vehicle && <Photo language={language} icon="vehicle" title={t.transport}
        name={car ? [car.brand, car.model].filter(Boolean).join(' ') : vehicle}
        detail={car && vehicle} src={car?.image} example={!car && examples[tour.vehicle]} />}
      {tour.hotel && <Photo language={language} icon="hotel" title={t.hotel}
        name={stay?.title || hotel?.translations?.en?.title || t.included} detail={stay?.location}
        src={hotel?.image} example={!hotel && examples.hotels[index % examples.hotels.length]} />}
      {guide && <Photo language={language} icon="guide" title={guide.label}
        name={guide.value} src={tour.guideName?.trim() && tour.guidePhoto}
        example={!tour.guideName?.trim() && examples.portraits[index % examples.portraits.length]} />}
    </div>
    {missing.length > 0 && <p className="tour-exclusions">{t.absent} · {missing.join(' · ')}</p>}
  </>
}
