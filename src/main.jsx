import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App, { AdminPanel } from './App.jsx'
import { adminOrigin, isAdmin } from './hosts'

import MotionCursor from './components/MotionCursor.jsx'
import './theme.css'
import './public-assets.css'

const rootElement = document.getElementById('root')
const root = createRoot(rootElement)
rootElement.textContent = 'Loading GeoTravels…'

async function startApp() {
  if (import.meta.env.DEV && location.hostname === 'admin.localhost' && !isAdmin) {
    location.replace(adminOrigin)
    return
  }
  if (isAdmin) {
    document.title = 'GeoTravels · ადმინისტრაცია'
    document.documentElement.lang = 'ka'
    const { default: AdminPage } = await import('./pages/AdminPage')
    root.render(<StrictMode><MotionCursor /><AdminPage Panel={AdminPanel} /></StrictMode>)
    return
  }
  if (/^\/(Geotravels\/)?admin\/?$/.test(location.pathname) || new URLSearchParams(location.search).has('admin')) {
    location.replace(adminOrigin)
    return
  }

  const { default: content } = await import('./homeContent.json')
  root.render(
    <StrictMode>
      <MotionCursor />
      <App savedSiteContent={content} />
    </StrictMode>,
  )
}

startApp().catch((error) => {
  console.error('Could not start GeoTravels.', error)
  rootElement.textContent = 'GeoTravels could not be loaded. Please refresh to try again.'
})
