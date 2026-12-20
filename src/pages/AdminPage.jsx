import { useEffect, useState } from 'react'
import './AdminPage.css'

const logo = `${import.meta.env.BASE_URL}icons/geotravels_logo.svg`

const messages = {
  checking: 'სესიას ვამოწმებთ…',
  login: 'შედი ავტორიზებული Google ანგარიშით.',
  denied: 'ამ ანგარიშს წვდომა არ აქვს.',
  setup: 'Google-ით შესვლა ჯერ არ არის გამართული.',
  failed: 'შესვლა ვერ მოხერხდა. სცადე თავიდან.',
  offline: 'სერვერთან დაკავშირება ვერ მოხერხდა.',
}

export default function AdminPage({ Panel }) {
  // Local editor only. This never creates a Laravel session.
  if (import.meta.env.DEV && import.meta.env.VITE_LOCAL_ADMIN_PREVIEW === 'true'
    && ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)) {
    return <Panel user={{ name: 'ლოკალური რეჟიმი' }} logout={() => location.assign(import.meta.env.BASE_URL)} />
  }
  return <AuthenticatedAdmin Panel={Panel} />
}

function AuthenticatedAdmin({ Panel }) {
  const [session, setSession] = useState(null)
  const [status, setStatus] = useState('checking')
  const [result] = useState(() => new URLSearchParams(location.search).get('auth'))

  useEffect(() => {
    let pending
    if (result) history.replaceState(null, '', '/?admin')
    async function check() {
      pending?.abort()
      pending = new AbortController()
      const { signal } = pending
      try {
        const response = await fetch('/auth/me', { signal, cache: 'no-store', headers: { Accept: 'application/json' } })
        if ([401, 403].includes(response.status)) {
          setSession(null)
          setStatus(response.status === 403 ? 'denied' : ['denied', 'setup', 'failed'].includes(result) ? result : 'login')
          return
        }
        if (!response.ok) throw new Error()
        const data = await response.json()
        if (data.user?.role !== 'admin' || !data.csrf) throw new Error()
        if (!signal.aborted) setSession(data)
      } catch {
        if (!signal.aborted) {
          setSession(null)
          setStatus('offline')
        }
      }
    }
    check()
    window.addEventListener('focus', check)
    const timer = setInterval(check, 60000)
    return () => {
      pending?.abort()
      clearInterval(timer)
      window.removeEventListener('focus', check)
    }
  }, [result])

  async function logout() {
    try {
      const response = await fetch('/auth/logout', { method: 'POST', headers: { Accept: 'application/json', 'X-CSRF-TOKEN': session.csrf } })
      if (!response.ok && ![401, 403].includes(response.status)) throw new Error()
      location.replace('/?admin')
    } catch {
      window.alert('გასვლა ვერ მოხერხდა. განაახლე გვერდი და სცადე თავიდან.')
    }
  }

  if (session) return <Panel user={session.user} logout={logout} />
  return <main lang="ka" className="admin-login">
    <section>
      <a href={import.meta.env.BASE_URL}><img width="160" src={logo} alt="GeoTravels" /></a>
      <h1>ადმინისტრაცია</h1>
      <p role="status">{messages[status]}</p>
      {status !== 'checking' && (status === 'offline'
        ? <button className="admin-primary" onClick={() => location.reload()}>თავიდან ცდა</button>
        : <a className="admin-primary" href="/auth/google">Google-ით შესვლა</a>)}
    </section>
  </main>
}
