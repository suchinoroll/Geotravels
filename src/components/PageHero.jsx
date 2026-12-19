// The same full-height artwork and title treatment as the editable homepage.
export default function PageHero({ title, intro, image, children }) {
  return <section className="hero" id="top" aria-labelledby="hero-title">
    <div className="hero-visual" aria-hidden="true">
      {image && <img className="hero-photo" src={image} alt="" fetchPriority="high" />}
    </div>
    {children}
    <div className="hero-copy">
      <h1 id="hero-title"><span className="hero-line">{title}</span></h1>
      {intro && <p className="hero-intro">{intro}</p>}
    </div>
  </section>
}
