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

const EMOTION_LINES = {
  exhausted: "Rest is not a reward. It's a requirement.",
  overwhelmed: "One thing at a time. That's all it ever was.",
  stuck: "Not all movement is progress. Pause is valid.",
  grateful: "Hold this feeling. It came from real work.",
  motivated: "This clarity is earned. Use it well.",
  ambitious: "Big thinking needs room. You're in it."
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
  <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
    <circle cx="18" cy="18" r="18" fill="#1DB954"/>
    <path d="M25 14C21 12 15 12 11 14" stroke="white" strokeWidth="2.2" strokeLinecap="round"/>
    <path d="M24 18C20.5 16.5 15.5 16.5 12 18" stroke="white" strokeWidth="2.2" strokeLinecap="round"/>
    <path d="M23 22C20 20.8 16 20.8 13 22" stroke="white" strokeWidth="2.2" strokeLinecap="round"/>
  </svg>
)

const BackIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
    <path d="M20 12H4M4 12L10 6M4 12L10 18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
)

const ShareIcon = () => (
  <svg width="28" height="28" viewBox="0 0 32 32" fill="none">
    <path d="M16 4V22M16 4L10 10M16 4L22 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M8 16V26H24V16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
)

const RefreshIcon = () => (
  <svg width="28" height="28" viewBox="0 0 32 32" fill="none">
    <path d="M6 16C6 10.477 10.477 6 16 6C19.5 6 22.6 7.8 24.4 10.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    <path d="M26 16C26 21.523 21.523 26 16 26C12.5 26 9.4 24.2 7.6 21.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    <path d="M21 10H25V6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M11 26H7V22" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
)

const GLOBAL_STYLES = `
  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(10px); }
    to { opacity: 1; transform: translateY(0); }
  }
  @keyframes tickIn {
    from { opacity: 0; transform: scale(1.3); }
    to { opacity: 1; transform: scale(1); }
  }
  @keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
  }
  @keyframes blink {
    0%, 100% { opacity: 1; }
    50% { opacity: 0; }
  }
  .cursor {
    display: inline-block;
    width: 2px;
    margin-left: 2px;
    animation: blink 0.8s ease infinite;
    color: var(--text-primary);
  }
  .cursor-muted {
    display: inline-block;
    width: 2px;
    margin-left: 2px;
    animation: blink 0.8s ease infinite;
    color: var(--text-muted);
  }
`

function useTypewriter(text, speed, startDelay, enabled) {
  const [displayed, setDisplayed] = useState('')
  const [done, setDone] = useState(false)

  useEffect(() => {
    if (!enabled || !text) return
    setDisplayed('')
    setDone(false)
    let i = 0
    const timeout = setTimeout(() => {
      const interval = setInterval(() => {
        i++
        setDisplayed(text.slice(0, i))
        if (i >= text.length) {
          clearInterval(interval)
          setDone(true)
        }
      }, speed)
      return () => clearInterval(interval)
    }, startDelay)
    return () => clearTimeout(timeout)
  }, [text, enabled])

  return { displayed, done }
}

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
  const [seenQuotes, setSeenQuotes] = useState([])
  const [cutoff, setCutoff] = useState(false)
  const [countdown, setCountdown] = useState(5)
  const [screenKey, setScreenKey] = useState(0)
  const gifIndex = useRef(0)
  const emotionRef = useRef(null)

  const isQuoteScreen = screen === 'quote' && !cutoff
  const emotionLine = EMOTION_LINES[emotionRef.current] || "It's okay to feel this way."

  const { displayed: displayedQuote, done: quoteDone } = useTypewriter(
    quote ? `"${quote}"` : '',
    35,
    200,
    isQuoteScreen
  )

  const { displayed: displayedLine, done: lineDone } = useTypewriter(
    emotionLine,
    25,
    quoteDone ? 300 : 999999,
    isQuoteScreen && quoteDone
  )

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  useEffect(() => {
    fetch('/statements.json').then(r => r.json()).then(d => setStatements(d.statements))
    fetch('/quotes.json').then(r => r.json()).then(d => setQuotes(d))
  }, [])

  useEffect(() => {
    if (screen !== 'breathe') return
    setCountdown(5)
    const interval = setInterval(() => {
      setCountdown(c => {
        if (c <= 1) {
          clearInterval(interval)
          goToQuote()
          return 0
        }
        return c - 1
      })
    }, 1000)
    return () => clearInterval(interval)
  }, [screen])

  function goToScreen(s) {
    setScreenKey(k => k + 1)
    setScreen(s)
  }

  function loadStatements() {
    const unseen = statements.filter(s => !seenStatements.includes(s.text))
    const pool = unseen.length >= 7 ? unseen : statements
    const pick = pickRandom(pool, 7)
    setShown(pick)
    setSelected([])
  }

  function handleStart() {
    loadStatements()
    goToScreen('select')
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
    setSeenStatements([...seenStatements, ...shown.map(s => s.text)])
    goToScreen('breathe')
  }

  function goToQuote() {
    const day = getDay()
    const pool = (quotes[emotionRef.current]?.[day] || []).filter(q => !seenQuotes.includes(q))
    const finalPool = pool.length > 0 ? pool : quotes[emotionRef.current]?.[day] || []
    const pick = finalPool[Math.floor(Math.random() * finalPool.length)]
    setQuote(pick)
    setSeenQuotes(prev => [...prev, pick])
    setQuoteCount(1)
    setCutoff(false)
    goToScreen('quote')
  }

  function handleNewQuote() {
    const newCount = quoteCount + 1
    if (newCount >= 3) {
      gifIndex.current = (gifIndex.current + 1) % GIFS.length
      setCutoff(true)
      setQuoteCount(newCount)
      return
    }
    const day = getDay()
    const pool = (quotes[emotionRef.current]?.[day] || []).filter(q => !seenQuotes.includes(q))
    const finalPool = pool.length > 0 ? pool : quotes[emotionRef.current]?.[day] || []
    const pick = finalPool[Math.floor(Math.random() * finalPool.length)]
    setQuote(pick)
    setSeenQuotes(prev => [...prev, pick])
    setQuoteCount(newCount)
  }

  function handleTryAnother() {
    loadStatements()
    setCutoff(false)
    setQuoteCount(0)
    goToScreen('select')
  }

  function handleCutoffReset() {
    loadStatements()
    setCutoff(false)
    setQuoteCount(0)
    goToScreen('select')
  }

  function openSpotify() {
    const link = SPOTIFY[emotionRef.current] || 'https://open.spotify.com'
    window.open(link, '_blank')
  }

  const toggle = (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 10,
      background: theme === 'light' ? '#FFF4DF' : 'var(--toggle-bg)',
      borderRadius: 24, padding: '5px 12px',
      border: '0.5px solid var(--border)', cursor: 'pointer',
      width: 107, height: 40, flexShrink: 0, boxSizing: 'border-box' }}
      onClick={() => setTheme(t => t === 'light' ? 'dark' : 'light')}>
      <span style={{ fontSize: 18 }}>{theme === 'light' ? '◑' : '☽'}</span>
      <span style={{ fontSize: 15, opacity: 0.35 }}>☼</span>
    </div>
  )

  const header = (
    <div style={{ display: 'flex', justifyContent: 'space-between',
      alignItems: 'flex-start', padding: '20px 20px 0' }}>
      {toggle}
      <div style={{ textAlign: 'right' }}>
        <div style={{ fontFamily: 'var(--serif)', fontSize: 24,
          fontWeight: 600, color: 'var(--text-primary)', lineHeight: 1.2 }}>
          {getDateLabel()}
        </div>
        <div style={{ fontFamily: 'var(--sans)', fontSize: 18,
          color: 'var(--text-muted)', fontWeight: 400, lineHeight: 1.4 }}>
          {getDayLabel()}
        </div>
      </div>
    </div>
  )

  const screenStyle = {
    flex: 1, display: 'flex', flexDirection: 'column',
    animation: 'fadeUp 0.35s ease forwards'
  }

  if (screen === 'landing') return (
    <div style={screenStyle}>
      <style>{GLOBAL_STYLES}</style>
      {header}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column',
        justifyContent: 'center', padding: '0 20px' }}>
        <h1 style={{ fontFamily: 'var(--serif)', fontSize: 64,
          fontWeight: 600, lineHeight: 1.1, color: 'var(--text-primary)' }}>On Mute.</h1>
        <p style={{ fontFamily: 'var(--sans)', fontSize: 17, fontWeight: 300,
          color: 'var(--text-muted)', marginTop: 10, letterSpacing: '0.01em' }}>
          How's work treating you today
        </p>
      </div>
      <div style={{ padding: '0 20px 48px' }}>
        <button onClick={handleStart} style={{
          width: '100%', background: 'var(--text-primary)',
          color: 'var(--bg)', border: 'none', borderRadius: 40,
          padding: '16px 0', fontFamily: 'var(--serif)', fontSize: 24,
          fontWeight: 600, cursor: 'pointer',
          boxShadow: '0px 4px 8px rgba(0,0,0,0.15)',
          transition: 'transform 0.15s' }}
          onMouseDown={e => e.currentTarget.style.transform = 'scale(0.98)'}
          onMouseUp={e => e.currentTarget.style.transform = 'scale(1)'}
          onTouchStart={e => e.currentTarget.style.transform = 'scale(0.98)'}
          onTouchEnd={e => e.currentTarget.style.transform = 'scale(1)'}>
          Get Started
        </button>
      </div>
    </div>
  )

  if (screen === 'select') return (
    <div style={screenStyle}>
      <style>{GLOBAL_STYLES}</style>
      {header}
      <div style={{ padding: '16px 20px 0' }}>
        <p style={{ fontFamily: 'var(--sans)', fontSize: 16, fontWeight: 400,
          color: 'var(--text-muted)', lineHeight: 1.5 }}>
          Select the ones you resonate the most<br />with at the moment
        </p>
      </div>
      <div style={{ flex: 1, padding: '16px 20px 0',
        display: 'flex', flexDirection: 'column', gap: 12, overflowY: 'auto' }}>
        {shown.map((s, i) => {
          const isSel = selected.includes(s)
          const isLocked = selected.length === 3 && !isSel
          return (
            <div key={i}
              onClick={() => !isLocked && handleSelect(s)}
              style={{
                background: isSel ? 'var(--text-primary)' : 'var(--bg-card)',
                color: isSel ? 'var(--bg)' : 'var(--text-primary)',
                border: isSel ? '1px solid transparent' : '1px solid rgba(61,61,61,0.1)',
                borderRadius: 40, padding: '14px 20px',
                fontFamily: 'var(--sans)', fontSize: 14,
                fontWeight: 400, lineHeight: 1.55,
                cursor: isLocked ? 'default' : 'pointer',
                opacity: isLocked ? 0.3 : 1,
                boxShadow: isSel ? 'none' : '0px 4px 4px rgba(0,0,0,0.05)',
                transition: 'all 0.2s ease',
                userSelect: 'none' }}
              onMouseDown={e => { if (!isLocked) e.currentTarget.style.transform = 'scale(0.97)' }}
              onMouseUp={e => { e.currentTarget.style.transform = 'scale(1)' }}
              onTouchStart={e => { if (!isLocked) e.currentTarget.style.transform = 'scale(0.97)' }}
              onTouchEnd={e => { e.currentTarget.style.transform = 'scale(1)' }}>
              {s.text}
            </div>
          )
        })}
      </div>
      <div style={{ padding: '16px 20px 48px' }}>
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 12 }}>
          <div style={{
            fontFamily: 'var(--sans)', fontSize: 12,
            color: selected.length === 3 ? 'var(--text-primary)' : 'var(--text-hint)',
            letterSpacing: '0.08em', textTransform: 'uppercase',
            background: 'var(--bg-card)', border: '0.5px solid var(--border)',
            borderRadius: 20, padding: '4px 14px', transition: 'color 0.2s' }}>
            {selected.length}/3 selected
          </div>
        </div>
        <button onClick={handleSubmit}
          disabled={selected.length < 3}
          style={{
            width: '100%', background: 'var(--text-primary)',
            color: 'var(--bg)', border: 'none', borderRadius: 40,
            padding: '16px 0', fontFamily: 'var(--serif)', fontSize: 24,
            fontWeight: 600, cursor: selected.length < 3 ? 'default' : 'pointer',
            opacity: selected.length < 3 ? 0.2 : 1,
            transition: 'opacity 0.3s, transform 0.15s',
            boxShadow: selected.length === 3 ? '0px 4px 8px rgba(0,0,0,0.15)' : 'none' }}
          onMouseDown={e => { if (selected.length === 3) e.currentTarget.style.transform = 'scale(0.98)' }}
          onMouseUp={e => { e.currentTarget.style.transform = 'scale(1)' }}>
          Quote Time
        </button>
      </div>
    </div>
  )

  if (screen === 'breathe') return (
    <div style={screenStyle}>
      <style>{GLOBAL_STYLES}</style>
      {header}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column',
        justifyContent: 'center', alignItems: 'center',
        gap: 24, padding: '0 40px', textAlign: 'center' }}>
        <p style={{ fontFamily: 'var(--serif)', fontSize: 36, fontWeight: 600,
          color: 'var(--text-primary)', lineHeight: 1.25 }}>
          Take a deep breath.
        </p>
        <p style={{ fontFamily: 'var(--sans)', fontSize: 17, fontWeight: 300,
          color: 'var(--text-muted)', lineHeight: 1.5 }}>
          We've all been there.
        </p>
        <div key={countdown} style={{
          fontFamily: 'var(--serif)', fontSize: 72, fontWeight: 400,
          color: 'var(--text-muted)', lineHeight: 1,
          animation: 'tickIn 0.4s ease forwards' }}>
          {countdown}
        </div>
      </div>
    </div>
  )

  if (screen === 'quote') {
    if (cutoff) return (
      <div style={screenStyle}>
        <style>{GLOBAL_STYLES}</style>
        {header}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column',
          justifyContent: 'center', alignItems: 'center', padding: '0 20px',
          textAlign: 'center', gap: 24 }}>
          <img src={GIFS[gifIndex.current]} alt=""
            style={{ width: '100%', borderRadius: 12, maxHeight: 320,
              objectFit: 'cover', animation: 'fadeIn 0.4s ease forwards' }} />
          <p style={{ fontFamily: 'var(--serif)', fontSize: 26, lineHeight: 1.4,
            color: 'var(--text-primary)', animation: 'fadeUp 0.4s 0.1s ease both' }}>
            Okay therapist's office is <strong>closed.</strong><br />
            Go reply to that email.
          </p>
          <span onClick={handleCutoffReset}
            style={{ fontFamily: 'var(--serif)', fontSize: 18,
              textDecoration: 'underline', cursor: 'pointer',
              color: 'var(--text-primary)', animation: 'fadeUp 0.4s 0.2s ease both' }}>
            One Quote Never hurt Nobody!
          </span>
        </div>
      </div>
    )

    return (
      <div style={screenStyle}>
        <style>{GLOBAL_STYLES}</style>
        {header}

        <div style={{ padding: '16px 20px 0' }}>
          <div onClick={handleTryAnother}
            style={{ width: 40, height: 40, borderRadius: 40,
              border: '1px solid var(--text-primary)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', color: 'var(--text-primary)',
              transition: 'transform 0.15s' }}
            onMouseDown={e => e.currentTarget.style.transform = 'scale(0.92)'}
            onMouseUp={e => e.currentTarget.style.transform = 'scale(1)'}>
            <BackIcon />
          </div>
        </div>

        <div style={{ flex: 1, padding: '20px 20px 0' }}>
          <p style={{ fontSize: 12, letterSpacing: '0.12em',
            textTransform: 'uppercase', color: 'var(--text-muted)',
            marginBottom: 16, fontFamily: 'var(--sans)', fontWeight: 400,
            animation: 'fadeIn 0.3s ease both' }}>
            Quote for how you feel
          </p>

          <h2 style={{ fontFamily: 'var(--serif)', fontSize: 58,
            fontWeight: 600, lineHeight: '60px', marginBottom: 20,
            color: 'var(--text-primary)', minHeight: 180 }}>
            {displayedQuote}
            {!quoteDone && <span className="cursor">|</span>}
          </h2>

          <p style={{ fontFamily: 'var(--sans)', fontSize: 18,
            color: 'var(--text-muted)', lineHeight: 1.4, fontWeight: 300,
            minHeight: 28 }}>
            {displayedLine}
            {quoteDone && !lineDone && <span className="cursor-muted">|</span>}
          </p>

          {lineDone && (
            <div style={{ display: 'flex', justifyContent: 'space-between',
              alignItems: 'center', marginTop: 28,
              animation: 'fadeUp 0.4s ease both' }}>
              <span style={{ cursor: 'pointer', color: 'var(--text-primary)',
                transition: 'transform 0.15s' }}
                onClick={() => navigator.share?.({ text: quote })}
                onMouseDown={e => e.currentTarget.style.transform = 'scale(0.9)'}
                onMouseUp={e => e.currentTarget.style.transform = 'scale(1)'}>
                <ShareIcon />
              </span>
              {quoteCount < 3 && (
                <span style={{ cursor: 'pointer', color: 'var(--text-primary)',
                  transition: 'transform 0.15s' }}
                  onClick={handleNewQuote}
                  onMouseDown={e => e.currentTarget.style.transform = 'scale(0.9)'}
                  onMouseUp={e => e.currentTarget.style.transform = 'scale(1)'}>
                  <RefreshIcon />
                </span>
              )}
            </div>
          )}
        </div>

        {lineDone && (
          <div style={{ margin: '20px 20px 48px',
            background: '#383838', borderRadius: 12,
            padding: '12px 16px 12px 12px',
            display: 'flex', alignItems: 'center',
            gap: 14, cursor: 'pointer', height: 117,
            animation: 'fadeUp 0.4s ease both',
            transition: 'transform 0.15s' }}
            onClick={openSpotify}
            onMouseDown={e => e.currentTarget.style.transform = 'scale(0.98)'}
            onMouseUp={e => e.currentTarget.style.transform = 'scale(1)'}>
            <div style={{ width: 94, height: 94, background: 'white',
              borderRadius: 8, flexShrink: 0,
              display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <SpotifyLogo />
            </div>
            <div style={{ flex: 1 }}>
              <p style={{ color: 'white', fontFamily: 'var(--serif)',
                fontSize: 22, fontWeight: 600, lineHeight: 1.2 }}>
                {SPOTIFY_NAMES[emotionRef.current] || 'Spotify Playlist'}
              </p>
              <p style={{ color: 'rgba(255,255,255,0.65)', fontFamily: 'var(--sans)',
                fontSize: 14, marginTop: 4, fontWeight: 400 }}>
                to help get through the day
              </p>
              <p style={{ color: 'rgba(255,255,255,0.35)', fontFamily: 'var(--sans)',
                fontSize: 10, marginTop: 4, letterSpacing: '0.03em' }}>
                opens in Spotify app or browser
              </p>
            </div>
            <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: 20, flexShrink: 0 }}>→</span>
          </div>
        )}
      </div>
    )
  }
}
