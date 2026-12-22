import { useEffect, useState } from 'react'
import { siteRequest } from '../siteApi'

export default function AdminWhitelist({ csrf }) {
  const [list, setList] = useState(null)
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [attempt, retry] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    siteRequest('/whitelist', { signal: controller.signal }).then(setList).catch(() => {
      if (!controller.signal.aborted) setMessage('სიის ჩატვირთვა ვერ მოხერხდა.')
    })
    return () => controller.abort()
  }, [attempt])

  async function change(address, grant) {
    const target = address.trim().toLowerCase()
    if (!list || busy) return
    if (grant && [list.owner, ...list.emails].includes(target)) {
      setMessage('ამ ანგარიშს უკვე აქვს წვდომა.')
      return
    }
    const question = grant ? 'მიანიჭოთ ადმინისტრატორის უფლებები ამ ანგარიშს?' : 'გაუუქმოთ წვდომა ამ ანგარიშს?'
    if (!window.confirm(question + '\n' + target)) return
    setBusy(true)
    setMessage('')
    try {
      const next = await siteRequest('/whitelist', {
        method: grant ? 'POST' : 'DELETE', csrf, body: { email: target },
      })
      setList(next)
      if (grant) setEmail('')
      setMessage(grant ? 'წვდომა მინიჭებულია.' : 'წვდომა გაუქმებულია.')
    } catch {
      setMessage('ცვლილება ვერ დადასტურდა. განაახლეთ გვერდი და შეამოწმეთ სია.')
    } finally {
      setBusy(false)
    }
  }

  return <section className="admin-card access-panel" aria-busy={busy}>
    <h2>დაშვებული ანგარიშები</h2>
    <p>შესვლა შესაძლებელია მხოლოდ დადასტურებული Gmail-ის ან Google Workspace-ის ანგარიშით. სიის შეცვლა მხოლოდ მფლობელს შეუძლია.</p>
    {list ? <>
      <ul>
        <li><span>{list.owner}</span><span className="access-owner">მფლობელი</span></li>
        {list.emails.map(address => <li key={address}>
          <span>{address}</span>
          <button className="admin-ghost" disabled={busy} onClick={() => change(address, false)}>წვდომის გაუქმება</button>
        </li>)}
      </ul>
      <form onSubmit={event => { event.preventDefault(); change(email, true) }}>
        <label>ადმინისტრატორის ელფოსტა
          <input type="email" required maxLength={191} autoComplete="off" placeholder="name@example.com"
            value={email} onChange={event => setEmail(event.target.value)} disabled={busy} />
        </label>
        <button className="admin-primary" disabled={busy}>დამატება</button>
      </form>
    </> : message ? <button className="admin-ghost" onClick={() => { setMessage(''); retry(n => n + 1) }}>ხელახლა ცდა</button> : <p>იტვირთება…</p>}
    <p role="status">{message}</p>
  </section>
}
