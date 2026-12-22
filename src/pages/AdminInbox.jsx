import { useEffect, useState } from 'react'
import { siteRequest } from '../siteApi'

export default function AdminInbox() {
  const [rows, setRows] = useState([])
  const [more, setMore] = useState(false)
  const [status, setStatus] = useState('loading')
  const [query, setQuery] = useState({ before: null })

  useEffect(() => {
    const controller = new AbortController()
    const suffix = query.before ? '?before=' + query.before : ''
    siteRequest('/inbox' + suffix, { signal: controller.signal }).then(data => {
      if (controller.signal.aborted) return
      setRows(current => query.before ? [...current, ...data.items] : data.items)
      setMore(data.more)
      setStatus('ready')
    }).catch(() => {
      if (!controller.signal.aborted) setStatus('error')
    })
    return () => controller.abort()
  }, [query])

  function load(before = null) {
    setStatus('loading')
    setQuery({ before })
  }

  return <section className="admin-card inbox-panel" aria-busy={status === 'loading'}>
    <div className="admin-card-title">
      <h2>საკონტაქტო ფორმიდან</h2>
      <button className="admin-ghost" disabled={status === 'loading'} onClick={() => load()}>განახლება</button>
    </div>
    <div role="status">
      {status === 'loading' && 'იტვირთება…'}
      {status === 'error' && <>წერილების ჩატვირთვა ვერ მოხერხდა. <button className="admin-ghost" onClick={() => load(query.before)}>ხელახლა ცდა</button></>}
      {status === 'ready' && !rows.length && 'ჯერ წერილები არ არის.'}
    </div>
    {rows.map(row => <details key={row.id}>
      <summary><bdi>{row.name}</bdi> · <time>{row.created_at}</time></summary>
      <p>ელფოსტა · <bdi>{row.email}</bdi></p>
      {row.dates && <p>სასურველი თარიღები · <bdi>{row.dates}</bdi></p>}
      <p dir="auto">{row.message}</p>
    </details>)}
    {more && status === 'ready' && <button className="admin-ghost" onClick={() => load(rows.at(-1).id)}>მეტის ნახვა</button>}
  </section>
}
