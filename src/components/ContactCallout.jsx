// Shared closing invitation for every public catalogue and editorial page.
export default function ContactCallout({ labels }) {
  return <section className="contact-callout"><div><p className="eyebrow">{labels.eyebrow}</p><h2>{labels.ctaTitle}</h2><p>{labels.ctaText}</p></div><a href="?page=contact">{labels.ctaButton}<span>→</span></a></section>
}
