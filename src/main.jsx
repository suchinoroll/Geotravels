import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import MotionCursor from './components/MotionCursor.jsx'
import './theme.css'
import './public-assets.css'

const rootElement = document.getElementById('root')
const root = createRoot(rootElement)
const previewKeys = [
  'geotravels-content',
  'geotravels-tours',
  'geotravels-hotels',
  'geotravels-vehicles',
]

rootElement.textContent = 'Loading Geotravels preview…'

async function startApp() {
  const response = await fetch(`${import.meta.env.BASE_URL}preview-data.json`)
  if (!response.ok) throw new Error(`Preview data request failed (${response.status}).`)

  const previewData = await response.json()
  const missingKeys = previewKeys.filter((key) => !Object.hasOwn(previewData, key))
  if (missingKeys.length) throw new Error(`Preview data is missing: ${missingKeys.join(', ')}.`)

  root.render(
    <StrictMode>
      <MotionCursor />
      <App previewData={previewData} />
    </StrictMode>,
  )
}

startApp().catch((error) => {
  console.error('Could not start the Geotravels preview.', error)
  rootElement.textContent = 'The Geotravels preview could not be loaded.'
})
