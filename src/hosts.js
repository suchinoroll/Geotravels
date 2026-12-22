// Both hosts use the same build. Keep API calls relative to their own origin.
const local = ['localhost', '127.0.0.1', '[::1]', 'admin.localhost'].includes(location.hostname)
const port = location.port ? ':' + location.port : ''
export const adminOrigin = local ? location.protocol + '//127.0.0.1' + port : 'https://admin.geotravels.ge'
export const publicOrigin = local ? location.protocol + '//localhost' + port : 'https://geotravels.ge'
export const isAdmin = location.origin === adminOrigin
