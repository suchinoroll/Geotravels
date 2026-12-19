import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const supportedHotelHost = (hostname) => ['booking.com', 'hotels.com'].some(
  (host) => hostname === host || hostname.endsWith(`.${host}`),
)

// Keep hotel-site requests on the local server. This avoids browser CORS rules
// while restricting the endpoint to the two providers supported by the editor.
const hotelImportApi = () => {
  const handler = async (request, response) => {
    const requestedUrl = new URL(request.url, 'http://localhost').searchParams.get('url')

    try {
      const source = new URL(requestedUrl)
      if (!['https:', 'http:'].includes(source.protocol) || !supportedHotelHost(source.hostname)) {
        throw new Error('გამოიყენე Booking.com-ის ან Hotels.com-ის ბმული.')
      }

      const upstream = await fetch(source, {
        headers: {
          Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.9',
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Safari/537.36',
        },
        redirect: 'follow',
        signal: AbortSignal.timeout(15000),
      })

      if (!upstream.ok) throw new Error('ამ სასტუმროს გვერდი ამჟამად მიუწვდომელია.')
      const html = await upstream.text()
      if (!html.trim()) throw new Error('სასტუმროს გვერდზე მონაცემები ვერ მოიძებნა.')

      response.setHeader('Content-Type', 'application/json; charset=utf-8')
      response.setHeader('Cache-Control', 'no-store')
      response.end(JSON.stringify({ html }))
    } catch (error) {
      response.statusCode = 422
      response.setHeader('Content-Type', 'application/json; charset=utf-8')
      response.end(JSON.stringify({ error: error instanceof Error ? error.message : 'ინფორმაციის იმპორტი ვერ მოხერხდა.' }))
    }
  }

  return {
    name: 'hotel-import-api',
    configureServer(server) {
      server.middlewares.use('/api/hotel-import', handler)
    },
    configurePreviewServer(server) {
      server.middlewares.use('/api/hotel-import', handler)
    },
  }
}

// The previous public site exposes its catalogue through these public API routes.
// Proxy them locally so the new client reads the live source without CORS or copied data.
const legacyCatalogueApi = () => {
  const handler = async (request, response) => {
    const resource = new URL(request.url, 'http://localhost').searchParams.get('resource')
    const requestOptions = resource === 'hotels'
      ? { endpoint: 'Hotels', body: {} }
      : resource === 'gallery'
        ? { endpoint: 'Galery', body: { rows: 'all' } }
        : null

    if (!requestOptions) {
      response.statusCode = 400
      response.setHeader('Content-Type', 'application/json; charset=utf-8')
      response.end(JSON.stringify({ error: 'Unsupported legacy catalogue resource.' }))
      return
    }

    try {
      const upstream = await fetch(`https://geotravels.ge/api/${requestOptions.endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(requestOptions.body),
        signal: AbortSignal.timeout(15000),
      })
      if (!upstream.ok) throw new Error('Legacy catalogue is unavailable.')
      const data = await upstream.json()
      response.setHeader('Content-Type', 'application/json; charset=utf-8')
      response.setHeader('Cache-Control', 'no-store')
      response.end(JSON.stringify({ data, importedAt: new Date().toISOString() }))
    } catch (error) {
      response.statusCode = 502
      response.setHeader('Content-Type', 'application/json; charset=utf-8')
      response.end(JSON.stringify({ error: error instanceof Error ? error.message : 'Legacy catalogue import failed.' }))
    }
  }

  return {
    name: 'legacy-catalogue-api',
    configureServer(server) { server.middlewares.use('/api/legacy-catalogue', handler) },
    configurePreviewServer(server) { server.middlewares.use('/api/legacy-catalogue', handler) },
  }
}

// https://vite.dev/config/
export default defineConfig({
  base: '/Geotravels/',
  server: {
    port: 5173,
    strictPort: true,
    proxy: { '/auth/': 'http://[::1]:8001' },
    fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/backend/**', '**/.tools/**', '**/client_secret*.json'] },
    watch: { ignored: ['**/backend/**'] },
  },
  plugins: [react(), hotelImportApi(), legacyCatalogueApi()],
})
