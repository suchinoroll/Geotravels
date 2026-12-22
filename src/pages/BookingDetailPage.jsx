import TourDetailPage from './TourDetailPage'
import PageHero from '../components/PageHero'

const detailLabels = {
  en: { back: 'Back to catalogue', request: 'Send request', price: { tour: 'Tour price', hotel: 'Per night', vehicle: 'Per day' }, location: 'Location', duration: 'Duration', people: 'Guests', rooms: 'Rooms', seats: 'Seats', stars: 'Stars', city: 'City', color: 'Color' },
  ka: { back: 'კატალოგში დაბრუნება', request: 'მოთხოვნის გაგზავნა', price: { tour: 'ტურის ფასი', hotel: 'ღამეში', vehicle: 'დღეში' }, location: 'მდებარეობა', duration: 'ხანგრძლივობა', people: 'მგზავრების რაოდენობა', rooms: 'ნომრები', seats: 'ადგილები', stars: 'ვარსკვლავების რაოდენობა', city: 'ქალაქი', color: 'ფერი' },
  ru: { back: 'Назад к каталогу', request: 'Отправить запрос', price: { tour: 'Стоимость тура', hotel: 'За ночь', vehicle: 'За день' }, location: 'Местоположение', duration: 'Длительность', people: 'Гости', rooms: 'Номера', seats: 'Места', stars: 'Звёзды', city: 'Город', color: 'Цвет' },
  ar: { back: 'العودة إلى الكتالوج', request: 'إرسال طلب', price: { tour: 'سعر الجولة', hotel: 'في الليلة', vehicle: 'في اليوم' }, location: 'الموقع', duration: 'المدة', people: 'الضيوف', rooms: 'الغرف', seats: 'المقاعد', stars: 'النجوم', city: 'المدينة', color: 'اللون' },
}

// A real page for each selected listing, not an overlay over the catalogue.
export default function BookingDetailPage({ detail, language, vehicleLabels, tourLabels, vehicleName, contacts, fallbackImages, onBack, car, hotel }) {
  const labels = detailLabels[language] ?? detailLabels.en
  const isTour = detail.type === 'tour'
  const isHotel = detail.type === 'hotel'
  const item = detail.item
  const copy = isTour || isHotel ? (item.translations[language] ?? item.translations.en) : null
  const image = isTour ? item.image || fallbackImages.tour : isHotel ? item.image || fallbackImages.hotel : item.image
  const title = isTour || isHotel ? copy.title : `${item.brand} ${item.model}`
  if (isTour) return <TourDetailPage car={car} hotel={hotel} tour={item} copy={copy} image={image} language={language} labels={tourLabels} detailLabels={labels} vehicle={vehicleName} contacts={contacts} onBack={onBack} />

  const facts = isHotel
      ? [[labels.location, copy.location], [labels.stars, `${item.stars} / 5`], [labels.rooms, item.rooms]]
      : [[labels.city, vehicleLabels.cities[item.city] ?? item.city], [labels.color, vehicleLabels.colors[item.color] ?? item.color], [labels.seats, item.seats]]

  return <main className="listing-detail-page">
    <PageHero title={title}>
      <button type="button" className="listing-detail-back" onClick={onBack}>← {labels.back}</button>
    </PageHero>
    <div className="listing-summary">
      {image && <img src={image} alt={title} />}
      {copy?.description && <p>{copy.description}</p>}
    </div>
    <section className="listing-detail-content">
      <aside className="listing-detail-booking"><div><span>{labels.price[detail.type]}</span><strong>₾{item.price || 0}</strong></div><button type="button" onClick={() => { window.location.href = '?page=contact&listing=' + encodeURIComponent(title) }}>{labels.request}</button></aside>
      <div className="listing-detail-facts">{facts.map(([label, value]) => <div key={label}><span>{label}</span><strong>{value || '—'}</strong></div>)}</div>
    </section>
  </main>
}
