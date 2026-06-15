import { useCallback, useEffect, useRef, useState } from 'react'
import { missions, getMissionById, defaultMissionId } from './missions.js'

// ---- persistence helpers -------------------------------------------------

const KEYS = {
  active: 'mc.activeMission',
  stars: 'mc.stars',
  audio: 'mc.audio',
}

function load(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw == null ? fallback : JSON.parse(raw)
  } catch {
    return fallback
  }
}

function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* storage full / private mode — fail quietly, this is a toy */
  }
}

// ---- audio (Web Speech API, tap-triggered only) --------------------------

function useNarrator(audio) {
  // audio: { muted, volume } — volume is 0..1
  const audioRef = useRef(audio)
  audioRef.current = audio

  const speak = useCallback((text) => {
    const { muted, volume } = audioRef.current
    if (muted || !text) return
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
    // Cancel anything in flight so lines never pile up.
    window.speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(text)
    u.volume = Math.max(0, Math.min(1, volume))
    u.rate = 0.95
    u.pitch = 1.15
    window.speechSynthesis.speak(u)
  }, [])

  const stop = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel()
    }
  }, [])

  return { speak, stop }
}

// ---- deterministic star placement ---------------------------------------

function hash(str) {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return (h >>> 0) / 4294967295
}

function starStyle(star, i) {
  const a = hash(star.id + 'x')
  const b = hash(star.id + 'y')
  const left = 6 + a * 88 // keep off the edges
  const top = 10 + b * 78
  const size = 26 + Math.round(hash(star.id + 's') * 22)
  return {
    left: `${left}%`,
    top: `${top}%`,
    fontSize: `${size}px`,
    animationDelay: `${(i % 6) * 0.25}s`,
  }
}

// ---- celebration burst ---------------------------------------------------

function Celebration() {
  const pieces = Array.from({ length: 18 }, (_, i) => i)
  return (
    <div className="burst" aria-hidden="true">
      {pieces.map((i) => {
        const angle = (i / pieces.length) * Math.PI * 2
        const dist = 120 + (i % 3) * 60
        const emoji = ['⭐', '✨', '🌟', '💫'][i % 4]
        return (
          <span
            key={i}
            className="burst-piece"
            style={{
              '--dx': `${Math.cos(angle) * dist}px`,
              '--dy': `${Math.sin(angle) * dist}px`,
              animationDelay: `${(i % 5) * 0.04}s`,
            }}
          >
            {emoji}
          </span>
        )
      })}
    </div>
  )
}

// ---- adult menu ----------------------------------------------------------

function AdultMenu({ open, onClose, activeId, onPick }) {
  if (!open) return null
  const weeks = [...new Set(missions.map((m) => m.week))].sort((a, b) => a - b)
  return (
    <div className="adult-overlay" onClick={onClose}>
      <div className="adult-panel" onClick={(e) => e.stopPropagation()}>
        <div className="adult-head">
          <h2>Mission Control — grown-up menu</h2>
          <button className="adult-close" onClick={onClose} aria-label="Close menu">
            ✕
          </button>
        </div>
        <p className="adult-hint">Pick today's mission. Ellie only ever sees the one you choose.</p>
        {weeks.map((w) => (
          <div key={w} className="adult-week">
            <div className="adult-week-label">Week {w}</div>
            <div className="adult-mission-list">
              {missions
                .filter((m) => m.week === w)
                .map((m) => (
                  <button
                    key={m.id}
                    className={'adult-mission' + (m.id === activeId ? ' is-active' : '')}
                    onClick={() => onPick(m.id)}
                  >
                    <span className="adult-mission-icon">{m.icon}</span>
                    <span className="adult-mission-title">{m.title}</span>
                    {m.id === activeId && <span className="adult-mission-check">● active</span>}
                  </button>
                ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ---- hidden corner trigger (long-press) ----------------------------------

function AdultTrigger({ onOpen }) {
  const timer = useRef(null)
  const start = () => {
    timer.current = setTimeout(onOpen, 650)
  }
  const cancel = () => {
    if (timer.current) clearTimeout(timer.current)
    timer.current = null
  }
  return (
    <button
      className="adult-trigger"
      aria-label="Grown-up menu (press and hold)"
      onPointerDown={start}
      onPointerUp={cancel}
      onPointerLeave={cancel}
      onPointerCancel={cancel}
      onContextMenu={(e) => e.preventDefault()}
    >
      ⚙️
    </button>
  )
}

// ---- audio control (mute toggle + volume) --------------------------------

function AudioControl({ audio, setAudio }) {
  const { muted, volume } = audio
  return (
    <div className="audio-control" onClick={(e) => e.stopPropagation()}>
      <button
        className="audio-mute"
        aria-label={muted ? 'Unmute' : 'Mute'}
        onClick={() => setAudio({ ...audio, muted: !muted })}
      >
        {muted ? '🔇' : '🔊'}
      </button>
      <input
        className="audio-slider"
        type="range"
        min="0"
        max="1"
        step="0.05"
        value={volume}
        aria-label="Volume"
        onChange={(e) => setAudio({ muted: false, volume: parseFloat(e.target.value) })}
      />
    </div>
  )
}

// ---- main app ------------------------------------------------------------

export default function App() {
  const [screen, setScreen] = useState('hq') // hq | briefing | inprogress | reward | starsky
  const [activeId, setActiveId] = useState(() => load(KEYS.active, defaultMissionId))
  const [stars, setStars] = useState(() => load(KEYS.stars, []))
  const [audio, setAudioState] = useState(() => load(KEYS.audio, { muted: false, volume: 0.6 }))
  const [adultOpen, setAdultOpen] = useState(false)

  const mission = getMissionById(activeId)
  const { speak, stop } = useNarrator(audio)

  // persist
  useEffect(() => save(KEYS.active, activeId), [activeId])
  useEffect(() => save(KEYS.stars, stars), [stars])
  useEffect(() => save(KEYS.audio, audio), [audio])

  // stop narration whenever we leave a screen
  useEffect(() => () => stop(), [stop])

  const setAudio = (next) => setAudioState(next)

  const goBriefing = () => {
    setScreen('briefing')
    // First user tap — safe to narrate now (iOS unlocks audio on a gesture).
    speak(mission.audioScript)
  }

  const goOffScreen = () => {
    speak(mission.goScript || "Off you go! Come back when you're done.")
    setScreen('inprogress')
  }

  const weDidIt = () => {
    const star = { id: `${mission.id}-${Date.now()}`, missionId: mission.id, ts: Date.now() }
    setStars((prev) => [...prev, star])
    speak('Hooray! You did it, Astronaut Ellie! You earned a star!')
    setScreen('reward')
  }

  const toStarSky = () => {
    stop()
    setScreen('starsky')
  }

  const toHQ = () => {
    stop()
    setScreen('hq')
  }

  const pickMission = (id) => {
    setActiveId(id)
    setAdultOpen(false)
    setScreen('hq')
  }

  const accent = mission.accentColor || '#9bb7ff'

  return (
    <div className="app" style={{ '--accent': accent }}>
      <div className="stars-bg" aria-hidden="true" />

      {screen === 'hq' && (
        <Screen>
          <h1 className="hq-title" aria-hidden="true">Mission Control</h1>
          <button className="big-button start-button" onClick={goBriefing}>
            <span className="big-icon">🚀</span>
            <span className="big-label">Start today's mission</span>
          </button>
          <button className="ghost-button" onClick={toStarSky}>
            <span aria-hidden="true">⭐</span> My star sky
          </button>
        </Screen>
      )}

      {screen === 'briefing' && (
        <Screen>
          <div className="mission-icon" style={{ background: accent }}>
            <span>{renderIcon(mission.icon)}</span>
          </div>
          <button
            className="replay-button"
            aria-label="Hear it again"
            onClick={() => speak(mission.audioScript)}
          >
            🔁 Hear it again
          </button>
          <button className="big-button go-button" onClick={goOffScreen}>
            <span className="big-icon">🧑‍🚀</span>
            <span className="big-label">Let's go!</span>
          </button>
        </Screen>
      )}

      {screen === 'inprogress' && (
        // Calm holding screen — no sound, no attention-grabbing motion.
        <Screen calm>
          <div className="resting-moon" aria-hidden="true">🌙</div>
          <button className="big-button done-button" onClick={weDidIt}>
            <span className="big-icon">✅</span>
            <span className="big-label">We did it!</span>
          </button>
        </Screen>
      )}

      {screen === 'reward' && (
        <Screen>
          <Celebration />
          <div className="reward-star" aria-hidden="true">⭐</div>
          <button className="big-button" onClick={toStarSky}>
            <span className="big-icon">🌌</span>
            <span className="big-label">See my star sky</span>
          </button>
        </Screen>
      )}

      {screen === 'starsky' && (
        <div className="starsky">
          <div className="starsky-board" aria-label={`Your star sky. ${stars.length} stars.`}>
            {stars.length === 0 && (
              <div className="starsky-empty" aria-hidden="true">🌌</div>
            )}
            {stars.map((s, i) => (
              <span key={s.id} className="sky-star" style={starStyle(s, i)}>
                ⭐
              </span>
            ))}
          </div>
          <button className="big-button home-button" onClick={toHQ}>
            <span className="big-icon">🏠</span>
            <span className="big-label">Home</span>
          </button>
        </div>
      )}

      <AudioControl audio={audio} setAudio={setAudio} />
      <AdultTrigger onOpen={() => setAdultOpen(true)} />
      <AdultMenu
        open={adultOpen}
        onClose={() => setAdultOpen(false)}
        activeId={activeId}
        onPick={pickMission}
      />
    </div>
  )
}

function Screen({ children, calm }) {
  return <div className={'screen' + (calm ? ' screen-calm' : '')}>{children}</div>
}

// Icon can be an emoji or an image path.
function renderIcon(icon) {
  if (typeof icon === 'string' && (icon.startsWith('/') || icon.startsWith('http'))) {
    return <img className="mission-img" src={icon} alt="" />
  }
  return icon
}
