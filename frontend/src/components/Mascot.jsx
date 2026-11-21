import confetti from 'canvas-confetti'
import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'

// ---------------------------------------------------------------------------
// Mood logic
// ---------------------------------------------------------------------------

// True if an ISO date string (like "2026-11-21T10:30:00Z") is today in local time
function isToday(isoString) {
  return new Date(isoString).toDateString() === new Date().toDateString()
}

// "Today's tasks" = everything still to do, plus anything finished today.
// Tasks finished on an earlier day don't count toward today's progress.
function getTodayProgress(tasks) {
  const today = tasks.filter((t) => !t.done || (t.completed_at && isToday(t.completed_at)))
  return { total: today.length, done: today.filter((t) => t.done).length }
}

function getMood({ total, done }) {
  if (total === 0) return 'empty'
  if (done === total) return 'celebrating'
  if (done > 0) return 'happy'
  return 'sleepy'
}

function getSpeech(mood, { total, done }) {
  if (mood === 'empty' || mood === 'celebrating') return 'All done! Go touch grass 🌱'
  if (mood === 'happy') return `Nice rhythm! ${done} of ${total} done ✨`
  return 'Dream big, study well 🌱'
}

// What the cat says when you tap it
function getPokeSpeech(mood) {
  return mood === 'sleepy' ? "Huh?! I'm awake! 👀" : 'Hehe, that tickles! 😺'
}

// How long the cat stays "startled" after a tap (milliseconds)
const POKE_DURATION = 1600

// How the whole cat moves in each mood. Framer Motion "variants" are named
// animation presets: we pick one by name with animate={mood}.
// Arrays like y: [0, -5, 0] are keyframes (go up 5px, then back down).
const CAT_MOTION = {
  sleepy: { y: [0, 2.5, 0], transition: { duration: 3.8, repeat: Infinity, ease: 'easeInOut' } },
  happy: { y: [0, -5, 0], transition: { duration: 2.4, repeat: Infinity, ease: 'easeInOut' } },
  celebrating: {
    y: [0, -11, 0, -6, 0],
    rotate: [0, -2, 2, 0],
    transition: { duration: 1.4, repeat: Infinity, ease: 'easeInOut' },
  },
  empty: { y: [0, -4, 0], transition: { duration: 3, repeat: Infinity, ease: 'easeInOut' } },
}

// ---------------------------------------------------------------------------
// The mascot component
// ---------------------------------------------------------------------------

// `tasks`: all tasks from both panels.
// `ready`: true once tasks have loaded (so we don't fire confetti on page load).
export default function Mascot({ tasks, ready }) {
  const progress = getTodayProgress(tasks)
  const mood = getMood(progress)
  const isLarge = mood === 'empty'

  // --- Tap to poke the cat ---
  const [poked, setPoked] = useState(false)
  const [pokeCount, setPokeCount] = useState(0) // changes on every tap, to replay the hop
  const pokeTimer = useRef(null)

  function handlePoke() {
    setPoked(true)
    setPokeCount((count) => count + 1)
    // Tapping again restarts the countdown, so the cat stays awake while you keep tapping
    clearTimeout(pokeTimer.current)
    pokeTimer.current = setTimeout(() => setPoked(false), POKE_DURATION)
  }

  // If the component disappears, cancel any pending timer.
  // (A function returned from useEffect is its "cleanup".)
  useEffect(() => () => clearTimeout(pokeTimer.current), [])

  const speech = poked ? getPokeSpeech(mood) : getSpeech(mood, progress)

  // Confetti only when the mood *changes* to celebrating.
  // useRef remembers a value between renders without causing a re-render.
  // null = "haven't checked yet", so an already-finished list on page load
  // doesn't trigger confetti.
  const wasCelebrating = useRef(null)
  useEffect(() => {
    if (!ready) return
    const celebrating = mood === 'celebrating'
    if (wasCelebrating.current === false && celebrating) {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.35 },
        colors: ['#8B5CF6', '#22C55E', '#F6B253', '#EC4899'],
      })
    }
    wasCelebrating.current = celebrating
  }, [ready, mood])

  // Avoid flashing the "empty" cat before tasks have loaded
  if (!ready) return <div className="h-32 sm:h-36" />

  return (
    <div
      className={`relative z-20 flex select-none ${
        isLarge ? 'my-4 flex-col items-center gap-2' : 'items-end justify-end pr-4 sm:pr-8'
      }`}
    >
      {/* Speech bubble. The `key` changes with the text, so AnimatePresence
          fades the old bubble out and the new one in whenever the text changes. */}
      <AnimatePresence mode="wait">
        <motion.div
          key={speech}
          initial={{ opacity: 0, y: 6, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -4, scale: 0.95 }}
          transition={{ duration: 0.22 }}
          className={`relative max-w-[230px] rounded-2xl border border-[#473D7A] bg-[#272144]/95 px-4 py-2.5 text-[#F3EFFF] shadow-lg backdrop-blur-md ${
            isLarge ? 'mb-1' : 'mr-1 mb-16 -rotate-3 sm:mb-20'
          }`}
        >
          <p className="text-center text-xs leading-snug font-bold sm:text-[13px]">{speech}</p>
          {/* Little tail pointing at the cat */}
          {!isLarge && (
            <div className="absolute bottom-3 -right-1.5 size-3 rotate-45 border-t border-r border-[#473D7A] bg-[#272144]" />
          )}
        </motion.div>
      </AnimatePresence>

      {/* The cat: the outer div does the mood animation (bobbing),
          the button inside does the tap reactions (squish + hop). */}
      <motion.div
        variants={CAT_MOTION}
        animate={mood}
        className={isLarge ? 'h-44 w-40' : '-mb-2 h-32 w-28 sm:h-36 sm:w-32'}
      >
        <motion.button
          key={pokeCount} // a new key replays the hop animation on every tap
          type="button"
          onClick={handlePoke}
          aria-label="Pet the cat"
          title="Pet me!"
          initial={false}
          animate={pokeCount > 0 ? { y: [0, -14, 0], rotate: [0, -4, 3, 0] } : undefined}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          whileTap={{ scale: 0.92 }}
          className="size-full cursor-pointer touch-manipulation rounded-3xl outline-none focus-visible:ring-2 focus-visible:ring-[#8B5CF6]/60"
        >
          <CatDrawing face={poked ? 'surprised' : mood} cheerful={mood === 'happy' || mood === 'celebrating'} />
        </motion.button>
      </motion.div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// The cat drawing: a black cat sitting upright with a green & white striped
// scarf. `face` picks the eyes; `cheerful` makes the tail and scarf move more.
// ---------------------------------------------------------------------------

const STRIPE_WHITE = '#EEF7EE'
const SCARF_GREEN = '#22A447'

function CatDrawing({ face, cheerful }) {
  return (
    <svg viewBox="0 0 160 185" className="size-full overflow-visible drop-shadow-[0_0_16px_rgba(139,92,246,0.45)]">
      <defs>
        <linearGradient id="catFur" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#24202f" />
          <stop offset="100%" stopColor="#0e0c14" />
        </linearGradient>
        <radialGradient id="catGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="eyeGreen" cx="50%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#BBF7A6" />
          <stop offset="55%" stopColor="#34D058" />
          <stop offset="100%" stopColor="#15803D" />
        </radialGradient>
        {/* Clip paths: the stripes are drawn as plain rectangles, then
            "clipped" so they only show inside the scarf shapes. */}
        <clipPath id="scarfWrapClip">
          <path d="M44 90 C60 102, 100 102, 116 90 L118 103 C102 116, 58 116, 42 103 Z" />
        </clipPath>
        <clipPath id="scarfEndClip">
          <path d="M98 102 C108 104, 120 102, 128 98 L136 138 C126 142, 116 144, 110 144 Z" />
        </clipPath>
      </defs>

      {/* Soft purple glow behind the cat */}
      <circle cx="80" cy="100" r="78" fill="url(#catGlow)" />

      {/* Body (sitting) */}
      <path
        d="M50 168 C42 136, 50 104, 80 98 C110 104, 118 136, 110 168 Z"
        fill="url(#catFur)"
        stroke="#3A3450"
        strokeWidth="1.5"
      />
      {/* Chest fluff */}
      <path
        d="M72 122 L76 128 L80 121 L84 128 L88 122"
        fill="none"
        stroke="#34304a"
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.5"
      />

      {/* Tail curling around the front (sways) */}
      <motion.path
        d="M108 158 C134 160, 142 176, 118 180 C96 183, 60 182, 36 174"
        fill="none"
        stroke="#17141F"
        strokeWidth="10"
        strokeLinecap="round"
        animate={{ rotate: cheerful ? [-3, 4, -3] : [-1, 1.5, -1] }}
        transition={{ duration: cheerful ? 1.6 : 3, repeat: Infinity, ease: 'easeInOut' }}
        style={{ originX: '108px', originY: '158px' }}
      />

      {/* Front paws */}
      <ellipse cx="68" cy="168" rx="11" ry="7" fill="#1a1724" stroke="#3A3450" strokeWidth="1.5" />
      <ellipse cx="92" cy="168" rx="11" ry="7" fill="#1a1724" stroke="#3A3450" strokeWidth="1.5" />
      <path d="M65 166 L65 171 M71 166 L71 171 M89 166 L89 171 M95 166 L95 171" stroke="#3A3450" strokeWidth="1.2" />

      {/* Head */}
      <g>
        {/* Ears with pink insides */}
        <path d="M47 58 L45 20 L74 42 Z" fill="#1a1724" stroke="#3A3450" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M51 50 L50 28 L67 42 Z" fill="#A0526D" opacity="0.75" />
        <path d="M113 58 L115 20 L86 42 Z" fill="#1a1724" stroke="#3A3450" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M109 50 L110 28 L93 42 Z" fill="#A0526D" opacity="0.75" />

        <ellipse cx="80" cy="68" rx="38" ry="32" fill="url(#catFur)" stroke="#3A3450" strokeWidth="1.5" />
        {/* Fluffy tuft on top */}
        <path
          d="M70 39 L74 33 L78 39 L82 32 L86 39"
          fill="none"
          stroke="#3A3450"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Whiskers */}
        <path
          d="M44 76 L28 73 M44 81 L29 83 M116 76 L132 73 M116 81 L131 83"
          stroke="#4B4560"
          strokeWidth="1.3"
          strokeLinecap="round"
        />

        {/* Nose + mouth */}
        <polygon points="77,80 83,80 80,83.5" fill="#4A4356" />
        <path
          d="M76 87 Q78.5 89.5 80 86 Q81.5 89.5 84 87"
          fill="none"
          stroke="#5A5270"
          strokeWidth="1.4"
          strokeLinecap="round"
        />

        {/* Eyes change with the mood (or when tapped) */}
        {face === 'sleepy' && <SleepyEyes />}
        {face === 'happy' && <OpenEyes />}
        {(face === 'celebrating' || face === 'empty') && <JoyfulEyes />}
        {face === 'surprised' && <SurprisedEyes />}
      </g>

      {/* Green & white striped scarf wrapped around the neck */}
      <g>
        <path
          d="M44 90 C60 102, 100 102, 116 90 L118 103 C102 116, 58 116, 42 103 Z"
          fill={SCARF_GREEN}
        />
        <g clipPath="url(#scarfWrapClip)">
          {[46, 60, 74, 88, 102, 116].map((x) => (
            <rect key={x} x={x} y="85" width="7" height="35" fill={STRIPE_WHITE} />
          ))}
        </g>
        <path
          d="M44 90 C60 102, 100 102, 116 90 L118 103 C102 116, 58 116, 42 103 Z"
          fill="none"
          stroke="#146B2E"
          strokeWidth="1.2"
        />

        {/* Hanging scarf end (sways) */}
        <motion.g
          animate={{ rotate: cheerful ? [-3, 5, -3] : [0, 2, 0] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
          style={{ originX: '100px', originY: '102px' }}
        >
          <path
            d="M98 102 C108 104, 120 102, 128 98 L136 138 C126 142, 116 144, 110 144 Z"
            fill={SCARF_GREEN}
          />
          <g clipPath="url(#scarfEndClip)">
            {[107, 120, 133].map((y) => (
              <rect key={y} x="90" y={y} width="55" height="7" fill={STRIPE_WHITE} transform={`rotate(-8 115 ${y})`} />
            ))}
          </g>
          <path
            d="M98 102 C108 104, 120 102, 128 98 L136 138 C126 142, 116 144, 110 144 Z"
            fill="none"
            stroke="#146B2E"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          {/* Fringe */}
          <path
            d="M113 144 L112 151 M119 143 L119 150 M125 142 L126 149 M131 140 L133 147"
            stroke={SCARF_GREEN}
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </motion.g>
      </g>
    </svg>
  )
}

// Closed eyes + floating "z Z"
function SleepyEyes() {
  return (
    <g>
      <path d="M57 67 Q65 73 73 67" fill="none" stroke="#6FD48A" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M87 67 Q95 73 103 67" fill="none" stroke="#6FD48A" strokeWidth="2.6" strokeLinecap="round" />
      <motion.text
        x="122"
        y="32"
        fill="#9D8DF1"
        fontSize="13"
        fontWeight="800"
        animate={{ opacity: [0.2, 1, 0.2], y: [34, 26, 20] }}
        transition={{ duration: 2.6, repeat: Infinity }}
      >
        z
      </motion.text>
      <motion.text
        x="133"
        y="19"
        fill="#C4B5FD"
        fontSize="16"
        fontWeight="800"
        animate={{ opacity: [0.1, 0.95, 0.1], y: [22, 12, 6] }}
        transition={{ duration: 2.6, delay: 0.6, repeat: Infinity }}
      >
        Z
      </motion.text>
    </g>
  )
}

// Big round green eyes
function OpenEyes() {
  return (
    <g>
      <ellipse cx="65" cy="67" rx="8.5" ry="9.5" fill="url(#eyeGreen)" />
      <ellipse cx="65" cy="68" rx="3.6" ry="6.5" fill="#0B0A10" />
      <circle cx="62.5" cy="63.5" r="2.2" fill="#FFFFFF" />
      <ellipse cx="95" cy="67" rx="8.5" ry="9.5" fill="url(#eyeGreen)" />
      <ellipse cx="95" cy="68" rx="3.6" ry="6.5" fill="#0B0A10" />
      <circle cx="92.5" cy="63.5" r="2.2" fill="#FFFFFF" />
    </g>
  )
}

// Wide-open startled eyes (after a tap) + a little "!"
function SurprisedEyes() {
  return (
    <g>
      <ellipse cx="65" cy="66" rx="10.5" ry="11.5" fill="url(#eyeGreen)" stroke="#0B0A10" strokeWidth="0.8" />
      <circle cx="65" cy="67" r="3.2" fill="#0B0A10" />
      <circle cx="62" cy="62" r="2.6" fill="#FFFFFF" />
      <ellipse cx="95" cy="66" rx="10.5" ry="11.5" fill="url(#eyeGreen)" stroke="#0B0A10" strokeWidth="0.8" />
      <circle cx="95" cy="67" r="3.2" fill="#0B0A10" />
      <circle cx="92" cy="62" r="2.6" fill="#FFFFFF" />
      <text x="124" y="34" fill="#FBBF24" fontSize="20" fontWeight="900">
        !
      </text>
    </g>
  )
}

// Happy arched eyes + twinkling stars
function JoyfulEyes() {
  return (
    <g>
      <path d="M57 69 Q65 60 73 69" fill="none" stroke="#4ADE80" strokeWidth="3" strokeLinecap="round" />
      <path d="M87 69 Q95 60 103 69" fill="none" stroke="#4ADE80" strokeWidth="3" strokeLinecap="round" />
      <motion.path
        d="M22 34 L24 28 L26 34 L32 36 L26 38 L24 44 L22 38 L16 36 Z"
        fill="#FBBF24"
        animate={{ scale: [0.7, 1.2, 0.7], opacity: [0.4, 1, 0.4] }}
        transition={{ duration: 1.5, repeat: Infinity }}
      />
      <motion.path
        d="M136 26 L137.5 21 L139 26 L144 27.5 L139 29 L137.5 34 L136 29 L131 27.5 Z"
        fill="#A78BFA"
        animate={{ scale: [1.1, 0.7, 1.1], opacity: [1, 0.4, 1] }}
        transition={{ duration: 1.8, repeat: Infinity }}
      />
    </g>
  )
}
