import { useEffect, useRef, useState } from 'react'

// Standalone previews never send edits or personal details to a server.
export const connected = import.meta.env.PROD || import.meta.env.MODE === 'connected' || import.meta.env.VITE_SITE_API === 'true'

export async function siteRequest(path, { method = 'GET', csrf, body, signal } = {}) {
  const headers = { Accept: 'application/json' }
  const multipart = body instanceof FormData
  if (body && !multipart) headers['Content-Type'] = 'application/json'
  if (csrf) headers['X-CSRF-TOKEN'] = csrf
  const response = await fetch('/api' + path, {
    method, headers, signal, cache: 'no-store', body: multipart ? body : JSON.stringify(body),
  })
  if (!response.ok) {
    const error = new Error('Site request failed')
    error.status = response.status
    throw error
  }
  if (response.status !== 204) return response.json()
}

export async function dashboard(session, signal) {
  const [posts, hotels, bookings, gallery, cars] = await Promise.all([
    ...['/Posts','/Hotels','/bookings'].map(path => siteRequest(path, { signal })),
    siteRequest('/Galery', { method:'POST', body:{ rows:'all' }, signal }).catch(() => null),
    siteRequest('/cars', { signal }).catch(() => null),
  ])
  if (!Object.hasOwn(posts,'posts') || !Array.isArray(hotels) || !Object.hasOwn(bookings,'bookings')
    || ![posts.posts, hotels[0], bookings.bookings].every(rows => rows == null || Array.isArray(rows))) {
    throw new Error('Invalid legacy response')
  }
  return {
    csrf: session.csrf, writes: session.legacyWrites,
    legacyTours: posts.posts ?? [], legacyHotels: hotels[0] ?? [], reservations: bookings.bookings ?? [],
    gallery: Array.isArray(gallery) ? gallery : [], galleryOffline: !Array.isArray(gallery),
    vehicles: Array.isArray(cars?.vehicles) ? cars.vehicles : [], carsOffline: !Array.isArray(cars?.vehicles) || !Number.isInteger(cars?.version),
    versions: { vehicles: cars?.version ?? 0 },
  }
}

// Only send fields supported by the existing PHP handlers.
export async function legacyWrite(resource, key, item, language) {
  if (resource === 'bookings') return ['/bookingsactions', { id:key }]
  if (!item) return [resource === 'tours' ? '/DelPosts' : '/EditHotels', { id:key }]
  const copy = item.translations[language]
  if (resource === 'hotels') {
    const body = new FormData()
    body.set('action',key ? 'editlist' : 'add')
    if (key) body.set('id',key)
    body.set('name',copy.title)
    body.set('address',copy.location)
    body.set('link',item.bookingUrl || '')
    if (item.image?.startsWith('data:image/')) {
      body.set('img',await (await fetch(item.image)).blob(),'hotel.webp')
    } else if (!key || item.image !== item.originalCover) {
      throw new Error('ატვირთეთ სასტუმროს ფოტო ფაილიდან.')
    }
    return ['/hotel.php',body]
  }
  const original = item.legacy
  return ['/UpPost.php', {
    ...(key ? {id:key} : {}), lang:language === 'ka' ? 'ge' : language,
    city:copy.title, period:copy.duration, person:item.people, price:item.price,
    gidi:item.guides, valuta:String(original?.valuta ?? 0), active:item.status === 'გამოქვეყნებული' ? 1 : 0,
    img:original && item.image === item.originalCover ? original.fulurlimg || item.image : item.image,
    shortext:copy.description || '', content:item.fullText ?? original?.text ?? copy.description ?? '',
  }]
}

// A single in-flight write per resource keeps fast edits in order. Never publish
// on first render or automatically retry a stale version from another editor.
export function useAdminResource(resource, fallback, server) {
  const key = 'geotravels-' + resource
  const [value, setValue] = useState(() => {
    if (server) return server[resource] ?? fallback
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback } catch { return fallback }
  })
  const [status, setStatus] = useState('')
  const [saved, setSaved] = useState(value)
  const version = useRef(server?.versions[resource] ?? 0)
  const [writing, setWriting] = useState(false)
  const dirty = value !== saved

  useEffect(() => {
    if (!server) {
      localStorage.setItem(key, JSON.stringify(value))
      return
    }
    if (resource !== 'vehicles' || !dirty || writing || status) return
    const timer = setTimeout(async () => {
      setWriting(true)
      try {
        const result = await siteRequest('/cars', {
          method: 'PUT', csrf: server.csrf, body: { value, version: version.current },
        })
        version.current = result.version
        setSaved(value)
      } catch (error) {
        setStatus(error.status === 409 ? 'conflict' : 'error')
      } finally {
        setWriting(false)
      }
    }, resource === 'content' ? 500 : 0)
    return () => clearTimeout(timer)
  }, [key, server, value, dirty, writing, status, resource])

  return [value, setValue, {
    dirty: Boolean(server && resource === 'vehicles' && (dirty || writing)), status,
    retry: () => setStatus(''),
  }]
}
