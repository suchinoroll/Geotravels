import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import react from '@vitejs/plugin-react'
import { readFileSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import catalogueTranslations from './src/catalogueTranslations.json' with { type: 'json' }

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

// Forward only public catalogue reads, with fixed upstream paths and bodies.
const legacyCatalogueApi = () => {
  function install(server) {
    for (const endpoint of ['items', 'Hotels', 'Galery']) {
      server.middlewares.use('/api/' + endpoint, async (req, res, next) => {
        if (endpoint === 'Hotels' && req.method === 'GET') {
          // Hand the private hotel list to Laravel's authenticated route.
          return next()
        }
        if (req.method !== 'POST' || req.url !== '/') {
          res.writeHead(404).end()
          return
        }
        try {
          const result = await fetch('https://geotravels.ge/api/' + endpoint, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(endpoint === 'Galery' ? { rows: 'all' } : { translations: true }),
            signal: AbortSignal.timeout(12000),
          })
          if (!result.ok) throw new Error()
          const payload = await result.json()
          // Mirror the database import in development until the PHP update is installed.
          if (endpoint !== 'Galery') {
            const tours = endpoint === 'items'
            const variants = tours ? catalogueTranslations.tours : catalogueTranslations.hotels
            for (const row of (tours ? payload[0].posts : payload) ?? []) {
              row.translations ??= variants[row.id] ?? {}
            }
          }
          res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
          res.end(JSON.stringify(payload))
        } catch {
          res.writeHead(502).end()
        }
      })
    }
  }
  return { name: 'legacy-catalogue', configureServer: install, configurePreviewServer: install }
}

// Only ship assets the public site or the admin panel uses.
const releaseAssets = {
  name: 'geotravels-release-assets',
  apply: 'build',
  generateBundle() {
    const root = fileURLToPath(new URL('./public/', import.meta.url))
    const files = ['favicon.svg', 'Cursor.svg', 'fonts/GeoTravels-ArcOne-Tight.ttf']
    for (const folder of ['hero', 'home', 'icons', 'icons/star']) {
      const suffix = folder.startsWith('icons') ? '.svg' : '.webp'
      for (const file of readdirSync(root + folder, { withFileTypes: true })) {
        if (file.isFile() && file.name.endsWith(suffix)) files.push(folder + '/' + file.name)
      }
    }
    for (const fileName of files) {
      this.emitFile({ type: 'asset', fileName, source: readFileSync(root + fileName) })
    }
  },
}

// Start PHP only for the connected WebStorm preview. Never serve the project root.
const localPhp = {
  name: 'geotravels-local-php',
  apply: (_, env) => env.command === 'serve' && env.mode === 'connected',
  configureServer(server) {
    const php = process.env.PHP_BINARY || (existsSync('C:/xampp/php/php.exe') ? 'C:/xampp/php/php.exe' : 'php')
    const child = spawn(php, ['-S', '127.0.0.1:8001', '-t', 'public', 'public/index.php'], {
      cwd: fileURLToPath(new URL('./backend/', import.meta.url)),
      windowsHide: true, stdio: 'ignore',
      env: { ...process.env, APP_ENV:'local', DB_CONNECTION:'sqlite', DB_URL:'',
        DB_DATABASE:fileURLToPath(new URL('./backend/database/database.sqlite', import.meta.url)) },
    })
    child.once('error', () => server.config.logger.error('Unable to start PHP. Check PHP_BINARY.'))
    child.once('exit', code => {
      if (code && !child.killed) server.config.logger.error('PHP stopped. Check port 8001.')
    })
    const stop = () => { if (!child.killed && child.exitCode === null) child.kill() }
    process.once('exit', stop)
    server.httpServer?.once('close', () => {
      process.off('exit', stop)
      stop()
    })
  },
}

export default defineConfig({
  base: '/',
  build: { copyPublicDir: false },
  server: {
    host: '127.0.0.1',
    port: 5173,
    strictPort: true,
    // Laravel matches the admin routes against the browser's original host.
    proxy: {
      '/auth/': { target: 'http://127.0.0.1:8001', changeOrigin: false },
      '^/api/Hotels$': { target: 'http://127.0.0.1:8001', changeOrigin: false, bypass(req) { if (req.method === 'POST') return req.url } },
      '^/api/(inbox(?:[?]|$)|whitelist$|contact$|cars$|Posts|bookings|UpPost[.]php|hotel[.]php|EditHotels|DelPosts|bookingsactions)': { target: 'http://127.0.0.1:8001', changeOrigin: false },
    },
    fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/backend/**', '**/.tools/**', '**/client_secret*.json'] },
    watch: { ignored: ['**/backend/**'] },
  },
  plugins: [react(), localPhp, hotelImportApi(), legacyCatalogueApi(), releaseAssets],
})
