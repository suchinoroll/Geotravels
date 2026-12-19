const discoverDefaults = [
  'https://images.unsplash.com/photo-1565008447742-97f6f38c985c?auto=format&fit=crop&w=1200&q=82&fm=webp',
  'https://images.unsplash.com/photo-1551041777-ed277775d3e4?auto=format&fit=crop&w=1100&q=82&fm=webp',
  'https://images.unsplash.com/photo-1596395819057-e37f55a85103?auto=format&fit=crop&w=1100&q=82&fm=webp',
]
const aboutDefault = 'https://images.unsplash.com/photo-1610369125501-2957722c5d67?auto=format&fit=crop&w=1200&q=82&fm=webp'

function Editable({ as: Tag = 'span', value, editor, field, section, className = '' }) {
  const change = (event) => editor?.onLocaleChange(field, event.currentTarget.textContent)
  return <Tag className={`${className}${editor ? ' canvas-editable' : ''}`} contentEditable={Boolean(editor)} suppressContentEditableWarning onFocus={() => editor?.onSelect(section)} onBlur={change}>{value}</Tag>
}

// The public homepage is also the admin canvas: it becomes directly editable only when `editor` is supplied.
export default function HomePage({ copy, ui, heroImage, mediaImages = {}, imageCrops = {}, sectionStyles = {}, customSections = [], language = 'en', editor, discoverRef, aboutRef, servicesRef }) {
  const cropFor = (id) => ({ zoom: 1, x: 50, y: 50, ...imageCrops[id] })
  const imageStyle = (id) => { const crop = cropFor(id); return { objectPosition: `${crop.x}% ${crop.y}%`, transform: `scale(${crop.zoom})` } }
  const sectionStyle = (id) => { const style = sectionStyles[id] ?? {}; return { transform: `translateY(${style.offset ?? 0}px)`, textAlign: style.align ?? 'start', backgroundColor: style.background || undefined, color: !style.background && /^(#000|#000000|#080808|black)$/i.test(style.color) ? 'var(--ink)' : style.color || undefined } }
  const imageSelected = (event, id, section) => { event.stopPropagation(); editor?.onImageSelect?.(id, section) }
  const imageSource = (id, fallback) => mediaImages[id] || fallback
  // Shared, restrained card motion keeps the public site tactile without affecting editing mode.
  const followPointer = (event) => {
    const bounds = event.currentTarget.getBoundingClientRect()
    event.currentTarget.style.setProperty('--magnetic-x', `${((event.clientX - bounds.left) / bounds.width - .5) * 14}px`)
    event.currentTarget.style.setProperty('--magnetic-y', `${((event.clientY - bounds.top) / bounds.height - .5) * 14}px`)
    event.currentTarget.style.setProperty('--magnetic-tilt-x', `${((event.clientY - bounds.top) / bounds.height - .5) * -4.4}deg`)
    event.currentTarget.style.setProperty('--magnetic-tilt-y', `${((event.clientX - bounds.left) / bounds.width - .5) * 4.4}deg`)
    event.currentTarget.classList.add('is-magnetic')
  }
  const releasePointer = (event) => { event.currentTarget.classList.remove('is-magnetic'); ['--magnetic-x', '--magnetic-y', '--magnetic-tilt-x', '--magnetic-tilt-y'].forEach((property) => event.currentTarget.style.removeProperty(property)) }
  const magneticMotion = editor ? {} : { onMouseMove: followPointer, onMouseLeave: releasePointer }
  const heroCrop = cropFor('hero')
  return <>
    <section className={`hero ${editor?.selected === 'hero' ? 'canvas-selected' : ''}`} id="top" data-editor-element="hero" aria-labelledby="hero-title" onClick={() => editor?.onSelect('hero')} style={sectionStyle('hero')}>
      <div className="hero-visual" aria-hidden="true" onClick={(event) => imageSelected(event, 'hero', 'hero')} style={{ ...((heroImage || mediaImages.hero) ? { backgroundImage: `url("${heroImage || mediaImages.hero}")` } : {}), backgroundSize: heroImage || mediaImages.hero || heroCrop.zoom !== 1 ? `${heroCrop.zoom * 100}% auto` : 'cover', backgroundPosition: `${heroCrop.x}% ${heroCrop.y}%` }} />
      {editor && <label className="canvas-image-control">ფოტოს შეცვლა<input type="file" accept="image/*" onChange={(event) => editor.onImageUpload('hero', event)} /></label>}
      <div className="hero-copy"><h1 id="hero-title"><Editable value={copy.heroLead} editor={editor} field="heroLead" section="hero" />{' '}<Editable as="strong" value={copy.heroCountry} editor={editor} field="heroCountry" section="hero" /></h1></div>
    </section>
    <section className={`discover reveal ${editor?.selected === 'discover' ? 'canvas-selected' : ''}`} data-editor-element="discover" ref={discoverRef} aria-labelledby="discover-title" onClick={() => editor?.onSelect('discover')} style={sectionStyle('discover')}>
      <div className="section-heading"><h2 id="discover-title"><Editable as="em" value={copy.discoverAccent} editor={editor} field="discoverAccent" section="discover" />. <Editable value={copy.discoverRest} editor={editor} field="discoverRest" section="discover" /><span>.</span></h2><Editable as="p" value={copy.discoverDescription} editor={editor} field="discoverDescription" section="discover" /></div>
      <div className="place-grid">{discoverDefaults.map((fallback, index) => <article className={`place ${['place-statue', 'place-river', 'place-castle'][index]}`} key={fallback} onClick={(event) => imageSelected(event, `discover-${index}`, 'discover')} {...magneticMotion}><img className="place-image" src={imageSource(`discover-${index}`, fallback)} style={imageStyle(`discover-${index}`)} alt="" loading="lazy" />{editor && <label className="canvas-image-control">ფოტოს შეცვლა<input type="file" accept="image/*" onChange={(event) => editor.onImageUpload(`discover-${index}`, event)} /></label>}</article>)}</div>
    </section>
    <section className={`about reveal ${editor?.selected === 'about' ? 'canvas-selected' : ''}`} data-editor-element="about" ref={aboutRef} id="about" aria-labelledby="about-title" onClick={() => editor?.onSelect('about')} style={sectionStyle('about')}>
      <div className="about-photo" onClick={(event) => imageSelected(event, 'about', 'about')}><img src={imageSource('about', aboutDefault)} style={imageStyle('about')} alt="" loading="lazy" />{editor && <label className="canvas-image-control">ფოტოს შეცვლა<input type="file" accept="image/*" onChange={(event) => editor.onImageUpload('about', event)} /></label>}</div>
      <div className="about-copy"><Editable as="p" className="eyebrow" value={ui.aboutLabel} editor={editor} field="aboutLabel" section="about" /><h2 id="about-title">{copy.aboutBefore} <span>{copy.aboutGeorgia}</span> {copy.aboutAfter}{/^[.!?،؟]/.test(copy.aboutTrip) ? '' : ' '}<em>{copy.aboutTrip}</em></h2><Editable as="p" className="about-intro" value={ui.aboutIntro} editor={editor} field="aboutIntro" section="about" /><Editable as="p" value={ui.aboutText} editor={editor} field="aboutText" section="about" /><ul className="highlights">{ui.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}</ul></div>
    </section>
    <section className={`services reveal ${editor?.selected === 'services' ? 'canvas-selected' : ''}`} data-editor-element="services" ref={servicesRef} aria-labelledby="services-title" onClick={() => editor?.onSelect('services')} style={sectionStyle('services')}><div className="services-heading"><h2 id="services-title"><Editable value={ui.servicesLead} editor={editor} field="servicesLead" section="services" /><Editable as="span" value={ui.servicesAccent} editor={editor} field="servicesAccent" section="services" /><Editable value={ui.servicesTail} editor={editor} field="servicesTail" section="services" /></h2></div><div className="services-grid">{ui.services.map(([title, description, icon], index) => <article className="service-card" key={icon} {...magneticMotion}><i className="service-icon" style={{ '--icon': `url("${import.meta.env.BASE_URL}icons/${icon}")` }} aria-hidden="true" /><Editable as="h3" value={title} editor={editor} field={`service${index}Title`} section="services" /><Editable as="p" value={description} editor={editor} field={`service${index}Description`} section="services" /></article>)}</div></section>
    {customSections.map((section, index) => { const sectionCopy = section.translations?.[language] ?? section.translations?.en; const key = `custom-${section.id}`; const customEditor = editor ? { ...editor, onLocaleChange: (field, value) => editor.onCustomChange(section.id, field, value) } : null; return <section className={`custom-content-section ${index % 2 ? 'reverse' : ''} ${editor?.selected === key ? 'canvas-selected' : ''}`} data-editor-element={key} key={section.id} onClick={() => editor?.onSelect(key)} style={sectionStyle(key)}><div className="custom-content-media" onClick={(event) => imageSelected(event, key, key)}>{section.image ? <img src={section.image} style={imageStyle(key)} alt="" /> : <div className="custom-content-placeholder" />}{editor && <label className="canvas-image-control">ფოტოს შეცვლა<input type="file" accept="image/*" onChange={(event) => editor.onCustomImageUpload(section.id, event)} /></label>}</div><div className="custom-content-copy"><Editable as="p" className="eyebrow" value={sectionCopy?.eyebrow || 'GeoTravels'} editor={customEditor} field="eyebrow" section={key} /><Editable as="h2" value={sectionCopy?.title || 'New section'} editor={customEditor} field="title" section={key} /><Editable as="p" value={sectionCopy?.description || 'Add your story from the content editor.'} editor={customEditor} field="description" section={key} />{sectionCopy?.action && <Editable as="button" value={sectionCopy.action} editor={customEditor} field="action" section={key} />}</div></section> })}
  </>
}
