import PageHero from '../components/PageHero'

// Tours content is a standalone page; the shared header is owned by App.
export default function ToursPage({ labels, tours, TourCard }) {
  return <>
    <PageHero title={labels.title} />
    <section className="tour-catalogue">{tours.length ? <div className="tour-cards">{tours.map((tour, index) => <TourCard key={tour.id} tour={tour} index={index} />)}</div> : <p className="tour-empty">{labels.empty}</p>}</section>
  </>
}
