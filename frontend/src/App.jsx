import { useEffect, useState } from 'react'
import { mountChat } from './chat.js'

const NAME_KEYS = ['ad', 'adı', 'şirkət', 'şirkət adı', 'şirkətin adı']
const INTRO_KEYS = ['haqqında', 'təsvir', 'şüar']

const norm = (s) => s.normalize('NFC').trim().toLocaleLowerCase('az')

// Mərhələ: dəyəri "bitib" ilə başlayan və ya içində gün və ay olan sətir.
const DONE = /^\s*bitib(?![\p{L}])/iu
const DATE = /\d{1,2}\s+(yanvar|fevral|mart|aprel|may|iyun|iyul|avqust|sentyabr|oktyabr|noyabr|dekabr)/i
const isStage = (v) => typeof v === 'string' && (DONE.test(v) || DATE.test(v))

const capitalize = (s) => s.charAt(0).toLocaleUpperCase('az') + s.slice(1)

const isEmpty = (v) =>
  v == null ||
  (typeof v === 'string' && !v.trim()) ||
  (Array.isArray(v) && v.every(isEmpty)) ||
  (typeof v === 'object' && !Array.isArray(v) && Object.values(v).every(isEmpty))

function Value({ value }) {
  if (Array.isArray(value)) {
    return (
      <ul className="list">
        {value.filter((v) => !isEmpty(v)).map((v, i) => (
          <li key={i} className="list-item"><Value value={v} /></li>
        ))}
      </ul>
    )
  }
  if (typeof value === 'object') {
    return (
      <dl className="pairs">
        {Object.entries(value).filter(([, v]) => !isEmpty(v)).map(([k, v]) => (
          <div key={k} className="pair">
            <dt className="pair-key">{k}</dt>
            <dd className="pair-value"><Value value={v} /></dd>
          </div>
        ))}
      </dl>
    )
  }
  if (typeof value === 'boolean') return value ? 'Bəli' : 'Xeyr'
  const text = String(value)
  if (/^https?:\/\/\S+$/.test(text)) return <a className="link" href={text}>{text}</a>
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)) return <a className="link" href={`mailto:${text}`}>{text}</a>
  if (/^\+\d[\d\s()-]{7,}$/.test(text)) return <a className="link" href={`tel:${text.replace(/[^\d+]/g, '')}`}>{text}</a>
  return capitalize(text)
}

function Stage({ title, value }) {
  const [main, ...rest] = value.split(',').map((p) => p.trim()).filter(Boolean)
  return (
    <li className={DONE.test(value) ? 'stage done' : 'stage'}>
      <span className="dot" aria-hidden="true">
        <svg className="tick" viewBox="0 0 16 16"><path d="M3.5 8.5l3 3 6-7" /></svg>
      </span>
      <div className="card">
        <h2 className="card-title">{title}</h2>
        <p className="lead">{capitalize(main)}</p>
        {rest.length > 0 && <p className="sub">{capitalize(rest.join(', '))}</p>}
      </div>
    </li>
  )
}

function Card({ title, value }) {
  const wide = typeof value === 'object' && Object.keys(value).length > 4
  const short = typeof value !== 'object' && String(value).length <= 60
  return (
    <section className={wide ? 'card wide' : 'card'}>
      <h2 className="card-title">{title}</h2>
      <div className={short ? 'lead' : 'body'}>
        <Value value={value} />
      </div>
    </section>
  )
}

export default function App() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    fetch('/api/sirket')
      .then(async (r) => {
        const body = await r.json()
        if (!r.ok) throw new Error(body.detail)
        setData(body)
      })
      .catch((e) => setError(e.message || 'Serverlə əlaqə yoxdur'))
  }, [])

  useEffect(() => {
    mountChat().catch((e) => console.error('Chat açılmadı:', e))
  }, [])

  const entries = Object.entries(data ?? {}).filter(([, v]) => !isEmpty(v))
  const pick = (keys) => entries.find(([k, v]) => keys.includes(norm(k)) && typeof v === 'string')
  const name = pick(NAME_KEYS)
  const intro = pick(INTRO_KEYS)
  const rest = entries.filter((e) => e !== name && e !== intro)
  const stages = rest.filter(([, v]) => isStage(v))
  const cards = rest.filter(([, v]) => !isStage(v))

  useEffect(() => {
    if (name) document.title = name[1]
  }, [name?.[1]])

  if (error) return <main className="notice"><h1 className="notice-title">Məlumat yüklənmədi</h1><p className="notice-text">{error}</p></main>
  if (!data) return <main className="notice"><p className="notice-text">Yüklənir…</p></main>
  if (!entries.length) {
    return (
      <main className="notice">
        <h1 className="notice-title">Məlumat hələ əlavə edilməyib</h1>
        <p className="notice-text">sirket.json faylını doldurun və səhifəni yeniləyin.</p>
      </main>
    )
  }

  return (
    <>
      <header className="hero">
        <div className="inner">
          {name && <h1 className="title">{name[1]}</h1>}
          {intro && <p className="intro">{intro[1]}</p>}
          {stages.length > 0 && (
            <ol className="stages" style={{ '--cols': Math.min(stages.length, 4) }}>
              {stages.map(([k, v]) => <Stage key={k} title={k} value={v} />)}
            </ol>
          )}
        </div>
      </header>
      <main className="inner grid">
        {cards.map(([k, v]) => <Card key={k} title={k} value={v} />)}
      </main>
    </>
  )
}
