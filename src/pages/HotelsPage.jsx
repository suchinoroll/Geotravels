import PageHero from '../components/PageHero'

// Hotels mirror the tours catalogue so the two discovery pages stay visually consistent.
export default function HotelsPage({ labels, hotels, HotelCard }) {
  return <>
    <PageHero title={labels.title} />
    <section className="tour-catalogue">{hotels.length ? <div className="tour-cards">{hotels.map((hotel, index) => <HotelCard key={hotel.id} hotel={hotel} index={index} />)}</div> : <p className="tour-empty">{labels.empty}</p>}</section>
  </>
}
