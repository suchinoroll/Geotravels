import { useState } from 'react'
import HomePage from '../pages/HomePage'

const asset = (path) => `${import.meta.env.BASE_URL}${path}`

// The view icons are assets so the canvas controls match the rest of the site icon set.
const viewports = [
  ['desktop', asset('icons/desktopView.svg'), 'დესკტოპი'],
  ['tablet', asset('icons/tabletView.svg'), 'ტაბლეტი'],
  ['mobile', asset('icons/phoneView.svg'), 'მობაილი'],
]

// The sidebar manages page-level settings; editable text and photos live directly on the canvas.
export default function ContentEditor({ content, language, languageOptions, ui, onLanguageChange, onLocaleChange, onAppearanceChange, onHeroUpload, onImageUpload, onImageCropChange, onSectionStyleChange, onAddSection, onUpdateSection, onRemoveSection, onMoveSection, onSectionImageUpload }) {
  const [viewport, setViewport] = useState('desktop')
  const [selected, setSelected] = useState('hero')
  const [selectedImage, setSelectedImage] = useState('hero')
  const elements = [['hero', 'ჰერო'], ['discover', 'აღმოაჩინე'], ['about', 'ჩვენს შესახებ'], ['services', 'სერვისები']]
  const selectedName = elements.find(([id]) => id === selected)?.[1] ?? `სექცია ${content.customSections.findIndex((section) => `custom-${section.id}` === selected) + 1}`
  const selectedStyle = content.appearance.sectionStyles?.[selected] ?? {}
  const selectedCrop = content.appearance.imageCrops?.[selectedImage] ?? { zoom: 1, x: 50, y: 50 }
  const selectElement = (name) => { setSelected(name); setSelectedImage(name === 'hero' || name === 'about' ? name : ''); document.querySelector(`[data-editor-element="${name}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }) }
  const addSection = () => { const id = onAddSection(); setSelected(`custom-${id}`); setTimeout(() => document.querySelector(`[data-editor-element="custom-${id}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 0) }
  const selectImage = (image, section) => { setSelected(section); setSelectedImage(image) }
  const editor = { selected, onSelect: setSelected, onLocaleChange, onHeroUpload, onImageUpload, onImageSelect: selectImage, onCustomChange: onUpdateSection, onCustomImageUpload: onSectionImageUpload, mediaImages: content.appearance.images, imageCrops: content.appearance.imageCrops, sectionStyles: content.appearance.sectionStyles }

  return <section className="content-workspace canvas-first-workspace">
    <aside className="content-inspector canvas-inspector">
      <div className="content-inspector-title"><p className="eyebrow">რედაქტორი</p><h2>მთავარი გვერდი<span>.</span></h2><p>ტექსტის ან ფოტოს შესაცვლელად დააწკაპუნე მასზე.</p></div>
      <div className="content-panel"><p className="content-panel-label">ენა</p><div className="language-tabs content-language-tabs">{languageOptions.map(([code, label]) => <button key={code} type="button" className={language === code ? 'active' : ''} onClick={() => onLanguageChange(code)}>{label}</button>)}</div><span className="content-save-state"><i /> ავტომატურად შენახულია</span></div>
      <div className="content-panel content-colors"><p className="content-panel-label">გვერდის სტილი</p><label>აქცენტის ფერი<input type="color" value={content.appearance.accent} onChange={(event) => onAppearanceChange('accent', event.target.value)} /></label><label>ფონის ფერი<input type="color" value={content.appearance.background} onChange={(event) => onAppearanceChange('background', event.target.value)} /></label></div>
      <div className="content-panel element-properties">
        <p className="content-panel-label">არჩეული ელემენტი</p><strong>{selectedName}</strong>
        <label>ვერტიკალური მდებარეობა <output>{selectedStyle.offset ?? 0}px</output><input type="range" min="-80" max="80" value={selectedStyle.offset ?? 0} onChange={(event) => onSectionStyleChange(selected, 'offset', event.target.value)} /></label>
        <label>ტექსტის განლაგება<select value={selectedStyle.align ?? 'start'} onChange={(event) => onSectionStyleChange(selected, 'align', event.target.value)}><option value="start">მარცხნივ</option><option value="center">ცენტრში</option><option value="end">მარჯვნივ</option></select></label>
        <div className="property-colors"><label>ფონი<input type="color" value={selectedStyle.background ?? content.appearance.background} onChange={(event) => onSectionStyleChange(selected, 'background', event.target.value)} /></label><label>ტექსტი<input type="color" value={selectedStyle.color ?? '#121417'} onChange={(event) => onSectionStyleChange(selected, 'color', event.target.value)} /></label></div>
      </div>
      {selectedImage && <div className="content-panel crop-controls"><p className="content-panel-label">სურათი</p><strong>კადრის მორგება</strong><label>მასშტაბი <output>{Number(selectedCrop.zoom ?? 1).toFixed(2)}×</output><input type="range" min="1" max="2.5" step=".01" value={selectedCrop.zoom ?? 1} onChange={(event) => onImageCropChange(selectedImage, 'zoom', event.target.value)} /></label><label>ჰორიზონტალური ფოკუსი<input type="range" min="0" max="100" value={selectedCrop.x ?? 50} onChange={(event) => onImageCropChange(selectedImage, 'x', event.target.value)} /></label><label>ვერტიკალური ფოკუსი<input type="range" min="0" max="100" value={selectedCrop.y ?? 50} onChange={(event) => onImageCropChange(selectedImage, 'y', event.target.value)} /></label><label className="replace-image">ფოტოს შეცვლა<input type="file" accept="image/*" onChange={(event) => selectedImage.startsWith('custom-') ? onSectionImageUpload(Number(selectedImage.replace('custom-', '')), event) : onImageUpload(selectedImage, event)} /></label></div>}
      <div className="content-panel element-panel">
        <div className="custom-sections-title"><p className="content-panel-label">ელემენტები</p><button type="button" onClick={addSection}>+ სექცია</button></div>
        {elements.map(([name, label]) => <button type="button" key={name} className={selected === name ? 'element-row active' : 'element-row'} onClick={() => selectElement(name)}><i />{label}</button>)}
        {content.customSections.map((section, index) => <div className="custom-element-row" key={section.id}><button type="button" className={selected === `custom-${section.id}` ? 'element-row active' : 'element-row'} onClick={() => selectElement(`custom-${section.id}`)}><i />სექცია {index + 1}</button><span><button type="button" onClick={() => onMoveSection(section.id, -1)} disabled={index === 0}>↑</button><button type="button" onClick={() => onMoveSection(section.id, 1)} disabled={index === content.customSections.length - 1}>↓</button><button type="button" onClick={() => onRemoveSection(section.id)}>×</button></span></div>)}
      </div>
    </aside>
    <section className="content-canvas" aria-label="Live site preview">
      <header className="canvas-toolbar"><div><p className="eyebrow">წინასწარი ნახვა</p><strong>დააჭირე ელემენტს რედაქტირებისთვის</strong></div><div className="viewport-switcher">{viewports.map(([name, icon, label]) => <button key={name} type="button" className={viewport === name ? 'active' : ''} onClick={() => setViewport(name)} aria-label={label} title={label}><img src={icon} alt="" /></button>)}</div></header>
      <div className={`content-preview preview-${viewport}`}><div className="preview-site editor-preview-site" lang={language} dir={language === 'ar' ? 'rtl' : 'ltr'} style={{ '--red': content.appearance.accent, '--paper': content.appearance.background, '--hero-scale': 1 }}><div className="preview-site-header"><img src="/icons/geotravels_logo.svg" alt="GeoTravels" /><span /><span /><span /><span /></div><HomePage copy={content.languages[language]} ui={ui} heroImage={content.appearance.heroImage} mediaImages={content.appearance.images} imageCrops={content.appearance.imageCrops} sectionStyles={content.appearance.sectionStyles} customSections={content.customSections} language={language} editor={editor} discoverRef={null} aboutRef={null} servicesRef={null} /></div></div>
    </section>
  </section>
}
