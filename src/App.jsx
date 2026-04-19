import { useState, useEffect, useRef } from 'react'
import './App.css'

const GIFS = [
  'https://media.giphy.com/media/13Qumr2SLqrl5e/giphy.gif',
  'https://media.giphy.com/media/JIX9t2j0ZTN9S/giphy.gif'
]

const SPOTIFY = {
  exhausted: 'https://open.spotify.com/playlist/37i9dQZF1DX4sWSpwq3LiO',
  overwhelmed: 'https://open.spotify.com/playlist/37i9dQZF1DWZeKCadgRdKQ',
  stuck: 'https://open.spotify.com/playlist/37i9dQZF1EIgtQhtrTnEvk',
  grateful: 'https://open.spotify.com/playlist/37i9dQZF1DWYBO1MoTDhZI',
  motivated: 'https://open.spotify.com/playlist/37i9dQZF1DXc5e2bJhV6pu',
  ambitious: 'https://open.spotify.com/playlist/4Z4uVM9agjV6x9b1wXBhXr'
}

const SPOTIFY_NAMES = {
  exhausted: 'Peaceful Piano',
  overwhelmed: 'Deep Focus',
  stuck: 'Ambient Chill',
  grateful: 'Good Vibes',
  motivated: 'Morning Motivation',
  ambitious: 'Get Shit Done'
}

function getDay() {
  const day = new Date().getDay()
  if (day === 1) return 'monday'
  if (day === 6 || day === 0) return 'weekend'
  if (day === 5) return 'friday'
  return 'midweek'
}

function getDayLabel() {
  return new Date().toLocaleDateString('en-US', { weekday: 'long' })
}

function getDateLabel() {
  return new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }).replace(' ', "' ")
}

function pickRandom(arr, n) {
  const shuffled = [...arr].sort(() => Math.random() - 0.5)
  return shuffled.slice(0, n)
}

function scoreEmotion(picks) {
  const freq = {}
  picks.forEach(e => freq[e] = (freq[e] || 0) + 1)
  const sorted = Object.entries(freq).sort((a, b) => b[1] - a[1])
  const top = sorted.filter(x => x[1] === sorted[0][1])
  return top[Math.floor(Math.random() * top.length)][0]
}

const SpotifyLogo = () => (
  <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
    <circle cx="14" cy="14" r="14" fill="#1DB954"/>
    <path d="M20 10.5C17 9 12 9 9 10.5" stroke="white" strokeWidth="1.8" strokeLinecap="round"/>
    <path d="M19 13.5C16.5 12.2 11.5 12.2 9.5 13.5" stroke="white" strokeWidth="1.8" strokeLinecap="round"/>
    <path d="M18 16.5C16 15.5 12 15.5 10 16.5" stroke="white" strokeWidth="1.8" strokeLinecap="round"/>
  </svg>
)

export default function App() {
  const [theme, setTheme] = useState('light')
  const [screen, setScreen] = useState('landing')
  const [statements, setStatements] = useState([])
  const [quotes, setQuotes] = useState({})
  const [shown, setShown] = useState([])
  const [selected, setSelected] = useState([])
  const [emotion, setEmotion] = useState(null)
  const [quote, setQuote] = useState(null)
  const [quoteCount, setQuoteCount] = useState(0)
  const [seenStatements, setSeenStatements] = useState([])
  const [cutoff, setCutoff] = useState(false)
  const gif = useRef(GIFS[Math.floor(Math.random() * GIFS.length)]).current
  const emotionRef = useRef(null)

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  useEffect(() => {
    fetch('/statements.json').then(r => r.json()).then(d => setStatements(d.statements))
    fetch('/quotes.json').then(r => r.json()).then(d => setQuotes(d))
  }, [])

  function loadStatements() {
    const unseen = statements.filter(s => !seenStatements.includes(s.text))
    const pool = unseen.length >= 7 ? unseen : statements
    const pick = pickRandom(pool, 7)
    setShown(pick)
    setSelected([])
  }

  function handleStart() {
    loadStatements()
    setScreen('select')
  }

  function handleSelect(s) {
    if (selected.includes(s)) {
      setSelected(selected.filter(x => x !== s))
    } else {
      if (selected.length >= 3) return
      setSelected([...selected, s])
    }
  }

  function handleSubmit() {
    const detectedEmotion = scoreEmotion(selected.map(s => s.emotion))
    emotionRef.current = detectedEmotion
    setEmotion(detectedEmotion)
    const day = getDay()
    const pool = quotes[detectedEmotion]?.[day] || []
    const pick = pool[Math.floor(Math.random() * pool.length)]
    setQuote(pick)
    setQuoteCount(1)
    setCutoff(false)
    setSeenStatements([...seenStatements, ...shown.map(s => s.text)])
    setScreen('quote')
  }

  function handleNewQuote() {
    const newCount = quoteCount + 1
    if (newCount >= 3) {
      setCutoff(true)
      setQuoteCount(newCount)
      return
    }
    const day = getDay()
    const pool = quotes[emotionRef.current]?.[day] || []
    const pick = pool[Math.floor(Math.random() * pool.length)]
    setQuote(pick)
    setQuoteCount(newCount)
  }

  function handleTryAnother() {
    loadStatements()
    setCutoff(false)
    setQuoteCount(0)
    setScreen('select')
  }

  function handleCutoffReset() {
    loadStatements()
    setCutoff(false)
    setQuoteCount(0)
    setScreen('select')
  }

  function openSpotify() {
    const link = SPOTIFY[emotionRef.current] || 'https://open.spotify.com'
    window.open(link, '_blank')
  }

  const toggle = (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8,
      background: 'var(--toggle-bg)', borderRadius: 20, padding: '5px 10px',
      border: '0.5px solid var(--border)', cursor: 'pointer' }}
      onClick={() => setTheme(t => t === 'light' ? 'dark' : 'light')}>
      <span style={{ fontSize: 16 }}>{theme === 'light' ? '◑' : '☽'}</span>
      <span style={{ fontSize: 13, opacity: 0.4 }}>☼</span>
    </div>
  )

  const header = (
    <div style={{ display: 'flex', justifyContent: 'space-between',
      alignItems: 'flex-start', padding: '18px 20px 0' }}>
      {toggle}
      <div style={{ fontFamily: 'var(--serif)', fontSize: 15,
        textAlign: 'right', lineHeight: 1.35 }}>
        {getDateLabel()}
        <div style={{ fontFamily: 'var(--sans)', fontSize: 12,
          color: 'var(--text-muted)', fontWeight: 300 }}>
          {getDayLabel()}
        </div>
      </div>
    </div>
  )

  if (screen === 'landing') return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
      {header}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column',
        justifyContent: 'center', padding: '0 28px' }}>
        <h1 style={{ fontFamily: 'var(--serif)', fontSize: 52,
          fontWeight: 400, lineHeight: 1.1 }}>On Mute.</h1>
        <p style={{ fontFamily: 'var(--sans)', fontSize: 14,
          color: 'var(--text-muted)', marginTop: 10, letterSpacing: '0.01em' }}>
          How's work treating you today
        </p>
      </div>
      <div style={{ padding: '0 20px 40px' }}>
        <button onClick={handleStart} style={{
          width: '100%', background: 'var(--text-primary)',
          color: 'var(--bg)', border: 'none', borderRadius: 50,
          padding: 16, fontFamily: 'var(--sans)', fontSize: 14,
          fontWeight: 400, letterSpacing: '0.04em', cursor: 'pointer' }}>
          Get Started
        </button>
      </div>
    </div>
  )

  if (screen === 'select') return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
      {header}
      <div style={{ flex: 1, padding: '20px 20px 0' }}>
        <p style={{ fontSize: 9, letterSpacing: '0.12em',
          textTransform: 'uppercase', color: 'var(--text-hint)',
          marginBottom: 14 }}>Pick three that feel true right now</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 8 }}>
          {shown.map((s, i) => {
            const isSel = selected.includes(s)
            const isLocked = selected.length === 3 && !isSel
            const isFull = i === shown.length - 1
            return (
              <div key={i}
                onClick={() => !isLocked && handleSelect(s)}
                style={{
                  gridColumn: isFull ? '1 / -1' : undefined,
                  width: isFull ? 'calc(50% - 4px)' : undefined,
                  margin: isFull ? '0 auto' : undefined,
                  background: isSel ? 'var(--text-primary)' : 'var(--bg-card)',
                  color: isSel ? 'var(--bg)' : 'var(--text-primary)',
                  border: '0.5px solid var(--border)',
                  borderRadius: 12, padding: '14px 12px',
                  fontSize: 12, lineHeight: 1.55,
                  cursor: isLocked ? 'default' : 'pointer',
                  opacity: isLocked ? 0.28 : 1,
                  transition: 'all 0.15s' }}>
                {s.text}
              </div>
            )
          })}
        </div>
      </div>
      <div style={{ padding: '16px 20px 40px' }}>
        <p style={{ textAlign: 'center', fontSize: 10,
          color: 'var(--text-hint)', letterSpacing: '0.06em',
          textTransform: 'uppercase', marginBottom: 10 }}>
          {selected.length} of 3 selected
        </p>
        <button onClick={handleSubmit}
          disabled={selected.length < 3}
          style={{
            width: '100%', background: 'var(--text-primary)',
            color: 'var(--bg)', border: 'none', borderRadius: 50,
            padding: 16, fontFamily: 'var(--sans)', fontSize: 14,
            fontWeight: 400, letterSpacing: '0.04em',
            cursor: selected.length < 3 ? 'default' : 'pointer',
            opacity: selected.length < 3 ? 0.25 : 1,
            transition: 'opacity 0.2s' }}>
          Show my quote
        </button>
      </div>
    </div>
  )

  if (screen === 'quote') {
    if (cutoff) return (
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        {header}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column',
          justifyContent: 'center', alignItems: 'center', padding: '0 28px',
          textAlign: 'center', gap: 20 }}>
          <img src={gif} alt=""
            style={{ width: '100%', borderRadius: 12, maxHeight: 300, objectFit: 'cover' }} />
          <p style={{ fontFamily: 'var(--serif)', fontSize: 22, lineHeight: 1.4 }}>
            Okay therapist's office is <strong>closed.</strong><br />
            Go reply to that email.
          </p>
          <span onClick={handleCutoffReset}
            style={{ fontFamily: 'var(--serif)', fontSize: 16,
              textDecoration: 'underline', cursor: 'pointer',
              color: 'var(--text-primary)' }}>
            One Quote Never hurt Nobody!
          </span>
        </div>
      </div>
    )

    return (
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        {header}
        <div style={{ padding: '12px 20px 0' }}>
          <span onClick={handleTryAnother}
            style={{ fontSize: 20, cursor: 'pointer', color: 'var(--text-muted)' }}>←</span>
        </div>
        <div style={{ flex: 1, padding: '24px 28px 0' }}>
          <p style={{ fontSize: 9, letterSpacing: '0.12em',
            textTransform: 'uppercase', color: 'var(--text-hint)',
            marginBottom: 16 }}>Quote for how you feel</p>
          <h2 style={{ fontFamily: 'var(--serif)', fontSize: 38,
            fontWeight: 400, lineHeight: 1.2, marginBottom: 16 }}>
            "{quote}"
          </h2>
          <p style={{ fontFamily: 'var(--sans)', fontSize: 15,
            color: 'var(--text-muted)', lineHeight: 1.5 }}>
            It's okay to feel this way.
          </p>
          <div style={{ display: 'flex', gap: 24, marginTop: 28 }}>
            <span style={{ fontSize: 22, cursor: 'pointer' }}
              onClick={() => navigator.share?.({ text: quote })}>↑</span>
            {!cutoff && quoteCount < 3 && (
              <span style={{ fontSize: 22, cursor: 'pointer' }}
                onClick={handleNewQuote}>↻</span>
            )}
          </div>
        </div>
        <div style={{ margin: '24px 20px 40px',
          background: 'var(--text-primary)', borderRadius: 12,
          padding: '16px 20px', display: 'flex', alignItems: 'center',
          gap: 14, cursor: 'pointer' }}
          onClick={openSpotify}>
          <div style={{ width: 48, height: 48, background: 'var(--bg-card)',
            borderRadius: 8, flexShrink: 0, display: 'flex',
            alignItems: 'center', justifyContent: 'center' }}>
            <SpotifyLogo />
          </div>
          <div style={{ flex: 1 }}>
            <p style={{ color: 'var(--bg)', fontFamily: 'var(--serif)',
              fontSize: 18, fontWeight: 400 }}>
              {SPOTIFY_NAMES[emotionRef.current] || 'Spotify Playlist'}
            </p>
            <p style={{ color: 'var(--text-muted)', fontFamily: 'var(--sans)',
              fontSize: 12, marginTop: 2 }}>to help get through the day</p>
            <p style={{ color: 'var(--text-hint)', fontFamily: 'var(--sans)',
              fontSize: 10, marginTop: 4, letterSpacing: '0.03em' }}>
              opens in Spotify app or browser</p>
          </div>
          <span style={{ color: 'var(--text-muted)', fontSize: 18, flexShrink: 0 }}>→</span>
        </div>
      </div>
    )
  }
}
