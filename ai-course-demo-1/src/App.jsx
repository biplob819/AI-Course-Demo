import { useEffect, useRef, useState } from 'react'
import Celebration from './Celebration.jsx'
import Snowfall from './Snowfall.jsx'
import { faqs as localFaqs, findFaq, getDemoReply, greeting } from './demoData.js'
import { loadFaqsFromSupabase } from './supabaseClient.js'
import { canListen, useVoice } from './useVoice.js'
import './App.css'

const OWNER_NAME = 'Arnab'
const ALL = 'All'
const STACKED_LAYOUT = '(max-width: 860px)'
// How long the bot "types" before its reply appears.
const TYPING_MS = 750
const TILT_DEGREES = 4
// Keep this key in step with the early script in index.html.
const THEME_KEY = 'sahaay-theme'
const THEMES = [
  { id: 'dark', label: 'Dark' },
  { id: 'gray', label: 'Gray' },
  { id: 'light', label: 'Light' },
]

function readSavedTheme() {
  const current = document.documentElement.dataset.theme
  return THEMES.some((theme) => theme.id === current) ? current : 'dark'
}

function App() {
  const [faqs, setFaqs] = useState(localFaqs)
  const [faqSource, setFaqSource] = useState('local')
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState(ALL)
  const [messages, setMessages] = useState([{ from: 'bot', text: greeting }])
  const [draft, setDraft] = useState('')
  const [celebrating, setCelebrating] = useState(false)
  const [theme, setTheme] = useState(readSavedTheme)
  const [matchedId, setMatchedId] = useState(null)
  const [typing, setTyping] = useState(0)
  const chatRef = useRef(null)
  const messagesRef = useRef(null)
  const timersRef = useRef([])
  const voice = useVoice({ onFinal: (text) => ask(text, { byVoice: true }) })

  // Cancel any pending bot replies if the app goes away.
  useEffect(() => () => timersRef.current.forEach(clearTimeout), [])

  // Let the highlighted FAQ card fade back after a moment.
  useEffect(() => {
    if (!matchedId) return
    const timer = setTimeout(() => setMatchedId(null), 2500)
    return () => clearTimeout(timer)
  }, [matchedId])

  // Try to load the FAQ cards from Supabase once. If that isn't set up yet,
  // the local demo FAQs stay on screen.
  useEffect(() => {
    loadFaqsFromSupabase().then((rows) => {
      if (rows) {
        setFaqs(rows)
        setFaqSource('supabase')
      }
    })
  }, [])

  // Apply the chosen colour theme to the whole page and remember it.
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try {
      localStorage.setItem(THEME_KEY, theme)
    } catch {
      // Storage can be blocked; the theme still applies for this visit.
    }
  }, [theme])

  // Keep the newest message in view, without moving the page itself.
  useEffect(() => {
    const list = messagesRef.current
    list.scrollTo({ top: list.scrollHeight, behavior: 'smooth' })
  }, [messages, typing])

  const categories = [ALL, ...new Set(faqs.map((faq) => faq.category))]
  const term = search.trim().toLowerCase()
  const visibleFaqs = faqs.filter(
    (faq) =>
      (category === ALL || faq.category === category) &&
      `${faq.question} ${faq.answer}`.toLowerCase().includes(term),
  )

  function ask(text, { byVoice = false } = {}) {
    const clean = text.trim()
    if (!clean) return
    const reply = getDemoReply(clean, faqs)
    setMessages((current) => [...current, { from: 'user', text: clean, byVoice }])
    setDraft('')
    if (byVoice) {
      // Show which common question the spoken words matched.
      setMatchedId(findFaq(clean, faqs)?.id ?? null)
    }

    // Show the typing dots for a moment, then the reply.
    setTyping((count) => count + 1)
    const timer = setTimeout(() => {
      timersRef.current = timersRef.current.filter((item) => item !== timer)
      setTyping((count) => count - 1)
      setMessages((current) => [...current, { from: 'bot', text: reply }])
      if (byVoice) voice.speak(reply)
    }, TYPING_MS)
    timersRef.current.push(timer)
  }

  // Tilt the floating chat a little towards the pointer (mouse only).
  function tiltChat(event) {
    if (event.pointerType !== 'mouse' || window.matchMedia(STACKED_LAYOUT).matches) return
    const panel = chatRef.current
    const box = panel.getBoundingClientRect()
    const x = (event.clientX - box.left) / box.width - 0.5
    const y = (event.clientY - box.top) / box.height - 0.5
    panel.style.setProperty('--tilt-x', `${(-y * TILT_DEGREES).toFixed(2)}deg`)
    panel.style.setProperty('--tilt-y', `${(x * TILT_DEGREES).toFixed(2)}deg`)
    panel.style.setProperty('--shine-x', `${((x + 0.5) * 100).toFixed(1)}%`)
    panel.style.setProperty('--shine-y', `${((y + 0.5) * 100).toFixed(1)}%`)
  }

  function resetTilt() {
    const panel = chatRef.current
    for (const name of ['--tilt-x', '--tilt-y', '--shine-x', '--shine-y']) {
      panel.style.removeProperty(name)
    }
  }

  function askFromCard(question) {
    ask(question)
    // On small screens the chat sits below the cards, so bring it into view.
    if (window.matchMedia(STACKED_LAYOUT).matches) {
      chatRef.current.scrollIntoView({ block: 'start' })
    }
  }

  function handleSubmit(event) {
    event.preventDefault()
    ask(draft)
  }

  return (
    <>
      <Snowfall />
      <header className="header">
        <div className="brand">
          <span className="logo" aria-hidden="true">S</span>
          <span className="brand-name">Sahaay</span>
        </div>
        <div className="header-actions">
          <div
            className="theme-switch"
            role="radiogroup"
            aria-label="Colour theme"
            style={{ '--active': THEMES.findIndex((item) => item.id === theme) }}
          >
            {THEMES.map((item) => (
              <button
                key={item.id}
                type="button"
                role="radio"
                aria-checked={theme === item.id}
                onClick={() => setTheme(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="name-button"
            aria-haspopup="dialog"
            onClick={() => setCelebrating(true)}
          >
            {OWNER_NAME}
          </button>
        </div>
      </header>

      <section className="hero inner">
        <span className="eyebrow">Smart support desk</span>
        <h1>
          Help, <span className="gradient-text">when you need it.</span>
        </h1>
        <p>
          Sahaay is a customer-support demo. Pick a common question or type your
          own, and see how a support chat could work.
        </p>
      </section>

      <main className="workspace inner">
        <section className="faq" aria-labelledby="faq-title">
          <div className="faq-header">
            <h2 id="faq-title">Common questions</h2>
            <span className={`source-tag ${faqSource}`}>
              {faqSource === 'supabase' ? 'Loaded from Supabase' : 'Local demo data'}
            </span>
          </div>

          <label htmlFor="faq-search" className="visually-hidden">
            Search questions
          </label>
          <input
            id="faq-search"
            className="search"
            type="search"
            placeholder="Search questions"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          <div className="filters" role="group" aria-label="Filter by category">
            {categories.map((name) => (
              <button
                key={name}
                type="button"
                aria-pressed={category === name}
                onClick={() => setCategory(name)}
              >
                {name}
              </button>
            ))}
          </div>

          {visibleFaqs.length > 0 ? (
            <div className="faq-grid">
              {visibleFaqs.map((faq) => (
                <button
                  key={faq.id}
                  type="button"
                  className={`faq-card${matchedId === faq.id ? ' matched' : ''}`}
                  onClick={() => askFromCard(faq.question)}
                >
                  <span className="faq-question">{faq.question}</span>
                  <span className="faq-category">{faq.category}</span>
                </button>
              ))}
            </div>
          ) : (
            <p className="empty">No questions match. Try another word or category.</p>
          )}
        </section>

        <section
          ref={chatRef}
          className="chat"
          aria-labelledby="chat-title"
          onPointerMove={tiltChat}
          onPointerLeave={resetTilt}
        >
          <span className="chat-shine" aria-hidden="true" />
          <div className="chat-header">
            <span className="bot-avatar large" aria-hidden="true">S</span>
            <div className="chat-title">
              <h2 id="chat-title">Chat with Sahaay Bot</h2>
              <span className="chat-note">
                <span className="online-dot" aria-hidden="true" />
                Online · scripted replies, not live AI
              </span>
            </div>
          </div>

          <ul ref={messagesRef} className="messages" aria-live="polite">
            {messages.map((message, index) => (
              <li key={index} className={`message-row ${message.from}`}>
                {message.from === 'bot' && (
                  <span className="bot-avatar" aria-hidden="true">S</span>
                )}
                <div className={`message ${message.from}`}>
                  {message.byVoice && <span className="voice-tag">Spoken</span>}
                  {message.text}
                </div>
              </li>
            ))}
            {typing > 0 && (
              <li className="message-row bot">
                <span className="bot-avatar" aria-hidden="true">S</span>
                <div className="message bot typing" aria-label="Sahaay Bot is typing">
                  <span />
                  <span />
                  <span />
                </div>
              </li>
            )}
          </ul>

          {!voice.listening && (
            <div className="quick-replies" role="group" aria-label="Suggested questions">
              {faqs.slice(0, 4).map((faq) => (
                <button key={faq.id} type="button" onClick={() => ask(faq.question)}>
                  {faq.question}
                </button>
              ))}
            </div>
          )}

          {(voice.listening || voice.error) && (
            <p className={`voice-status${voice.error ? ' error' : ''}`} role="status">
              {voice.error || 'Listening… speak your question, then pause.'}
            </p>
          )}

          <form className="composer" onSubmit={handleSubmit}>
            <label htmlFor="message" className="visually-hidden">
              Your message
            </label>
            <input
              id="message"
              type="text"
              placeholder={canListen ? 'Type or speak your question…' : 'Type your question…'}
              value={voice.listening ? voice.interim : draft}
              onChange={(event) => setDraft(event.target.value)}
              readOnly={voice.listening}
              autoComplete="off"
            />
            {canListen && (
              <button
                type="button"
                className={`mic-button${voice.listening ? ' listening' : ''}`}
                aria-pressed={voice.listening}
                aria-label={voice.listening ? 'Stop listening' : 'Speak your question'}
                title={voice.listening ? 'Stop listening' : 'Speak your question'}
                onClick={voice.listening ? voice.stop : voice.start}
              >
                <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                  <path
                    fill="currentColor"
                    d="M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3Zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.92V21h2v-3.08A7 7 0 0 0 19 11h-2Z"
                  />
                </svg>
              </button>
            )}
            <button type="submit" disabled={voice.listening || !draft.trim()}>
              Send
            </button>
          </form>
        </section>
      </main>

      <footer className="footer inner">
        Classroom demo. All names, orders and answers are fictional.
      </footer>

      {celebrating && (
        <Celebration name={OWNER_NAME} onClose={() => setCelebrating(false)} />
      )}
    </>
  )
}

export default App
