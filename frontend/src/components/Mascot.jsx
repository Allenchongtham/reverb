import confetti from 'canvas-confetti'
import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { isToday } from '../lib/dates'

// ---------------------------------------------------------------------------
// Mood logic
// ---------------------------------------------------------------------------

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

function getSpeech(mood, { total, done }, userName) {
  if (mood === 'empty' || mood === 'celebrating') {
    return userName ? `All done, ${userName}! Go touch grass.` : 'All done! Go touch grass.'
  }
  if (mood === 'happy') return `Nice rhythm! ${done} of ${total} done`
  return "Look at the job market, we're cooked fam"
}

// What the cat says when you tap it
function getPokeSpeech(mood) {
  return mood === 'sleepy' ? "Huh?! I'm awake!" : 'Hehe, that tickles!'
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
// `announcement` (optional): something the cat should say instead of the
// usual mood line, e.g. the Spin Wheel's pick.
// `userName`: your display name from Settings ('' if not set).
export default function Mascot({ tasks, ready, announcement, userName }) {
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

  // What to say, in order of priority: tap reaction > announcement > mood line
  const speech = poked ? getPokeSpeech(mood) : announcement || getSpeech(mood, progress, userName)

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
        colors: ['#8B5CF6', '#F6B253', '#10B981', '#EC4899'],
      })
    }
    wasCelebrating.current = celebrating
  }, [ready, mood])

  // Avoid flashing the "empty" cat before tasks have loaded
  if (!ready) return <div className="h-28" />

  return (
    <div
      className={`relative z-20 flex select-none ${
        isLarge ? 'my-4 flex-col items-center gap-3' : 'items-end justify-end pr-4 sm:pr-6'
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
            isLarge ? 'mb-1' : 'mr-2 mb-7 -rotate-3 sm:mb-9'
          }`}
        >
          <p className="text-center text-xs wrap-break-word leading-snug font-bold sm:text-[13px]">{speech}</p>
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
        className={isLarge ? 'h-32 w-48' : '-mb-3 h-28 w-40 sm:w-44'}
      >
        <motion.button
          key={pokeCount} // a new key replays the hop animation on every tap
          type="button"
          onClick={handlePoke}
          aria-label="Pet the cat"
          title="Pet me!"
          initial={false}
          animate={pokeCount > 0 ? { y: [0, -12, 0], rotate: [0, -4, 3, 0] } : undefined}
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
// The cat drawing (SVG from the UI design, with green eyes). Only the eyes
// and sparkles change between moods; the tail and scarf wag faster when happy.
// ---------------------------------------------------------------------------

const EYE_GREEN = '#4ADE80'

// `face` picks the eyes (the mood, or "surprised" right after a tap).
// `cheerful` makes the tail and scarf wag more.
function CatDrawing({ face, cheerful }) {

  return (
    <svg viewBox="0 0 220 135" className="size-full overflow-visible drop-shadow-[0_10px_18px_rgba(10,8,24,0.65)]">
      <defs>
        <linearGradient id="catFur" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#262238" />
          <stop offset="100%" stopColor="#141122" />
        </linearGradient>
        <linearGradient id="scarfRed" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#E14B3B" />
          <stop offset="100%" stopColor="#C9382A" />
        </linearGradient>
      </defs>

      {/* Curled tail (wags) */}
      <motion.path
        d="M178 106 C206 105, 214 82, 198 73 C187 67, 182 80, 193 85"
        fill="none"
        stroke="#1B172B"
        strokeWidth="12"
        strokeLinecap="round"
        animate={{ rotate: cheerful ? [-4, 8, -4] : [-1, 2, -1] }}
        transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
        style={{ originX: '178px', originY: '106px' }}
      />

      {/* Body */}
      <path
        d="M52 108 C50 74, 86 58, 134 62 C172 65, 190 86, 184 110 C180 120, 62 120, 52 108 Z"
        fill="url(#catFur)"
        stroke="#342D52"
        strokeWidth="2"
      />

      {/* Striped scarf */}
      <g>
        <path
          d="M46 78 C64 90, 108 88, 122 74 C126 83, 122 95, 110 98 C86 104, 54 98, 44 88 Z"
          fill="url(#scarfRed)"
          stroke="#8F241B"
          strokeWidth="1.5"
        />
        <path d="M64 84 L61 96 M84 85 L82 98 M104 82 L104 95" stroke="#F59E0B" strokeWidth="5" strokeLinecap="round" />
        {/* Scarf end (sways) */}
        <motion.g
          animate={{ rotate: cheerful ? [-3, 5, -3] : [0, 2, 0] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
          style={{ originX: '112px', originY: '88px' }}
        >
          <path
            d="M110 86 L146 95 L140 112 L105 100 Z"
            fill="url(#scarfRed)"
            stroke="#8F241B"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path d="M122 90 L118 103 M134 93 L130 107" stroke="#F59E0B" strokeWidth="4.5" strokeLinecap="round" />
          <path
            d="M145 97 L151 98 M143 103 L150 105 M141 109 L147 112"
            stroke="#F59E0B"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </motion.g>
      </g>

      {/* Head */}
      <g>
        {/* Ears */}
        <path d="M44 48 L39 14 L68 33 Z" fill="#1E1A2E" stroke="#342D52" strokeWidth="2" strokeLinejoin="round" />
        <path d="M46 42 L43 22 L61 34 Z" fill="#9D5C74" opacity="0.7" />
        <path d="M96 33 L123 14 L118 48 Z" fill="#1E1A2E" stroke="#342D52" strokeWidth="2" strokeLinejoin="round" />
        <path d="M102 34 L119 22 L115 42 Z" fill="#9D5C74" opacity="0.7" />

        <ellipse cx="81" cy="58" rx="41" ry="31" fill="url(#catFur)" stroke="#342D52" strokeWidth="2" />
        <path d="M76 28 L81 36 L86 28" fill="none" stroke="#3E3661" strokeWidth="2" strokeLinecap="round" />

        {/* Whiskers */}
        <path
          d="M39 58 L23 55 M39 64 L24 66 M123 58 L139 55 M123 64 L138 66"
          stroke="#5A5082"
          strokeWidth="1.6"
          strokeLinecap="round"
        />

        {/* Cheeks, nose, mouth */}
        <ellipse cx="56" cy="65" rx="6" ry="3.2" fill="#F472B6" opacity="0.35" />
        <ellipse cx="106" cy="65" rx="6" ry="3.2" fill="#F472B6" opacity="0.35" />
        <polygon points="78,61 84,61 81,64.5" fill="#F472B6" />
        <path
          d="M75 67 Q78 70 81 66 Q84 70 87 67"
          fill="none"
          stroke="#B8AFD9"
          strokeWidth="1.8"
          strokeLinecap="round"
        />

        {/* Eyes change with the mood (or when tapped) */}
        {face === 'sleepy' && <SleepyEyes />}
        {face === 'happy' && <OpenEyes />}
        {(face === 'celebrating' || face === 'empty') && <JoyfulEyes />}
        {face === 'surprised' && <SurprisedEyes />}
      </g>

      {/* Front paws resting on the card edge */}
      <ellipse cx="54" cy="115" rx="13" ry="6.5" fill="#231E36" stroke="#3B335C" strokeWidth="1.5" />
      <ellipse cx="86" cy="116" rx="13" ry="6.5" fill="#231E36" stroke="#3B335C" strokeWidth="1.5" />
    </svg>
  )
}

// Closed eyes + floating "z Z"
function SleepyEyes() {
  return (
    <g>
      <path d="M56 56 Q63 62 70 56" fill="none" stroke={EYE_GREEN} strokeWidth="2.6" strokeLinecap="round" />
      <path d="M92 56 Q99 62 106 56" fill="none" stroke={EYE_GREEN} strokeWidth="2.6" strokeLinecap="round" />
      <motion.text
        x="130"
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
        x="141"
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

// Open green eyes
function OpenEyes() {
  return (
    <g>
      <ellipse cx="63" cy="54" rx="5.5" ry="6.2" fill={EYE_GREEN} />
      <ellipse cx="63" cy="54" rx="2.2" ry="4.8" fill="#141122" />
      <circle cx="61.2" cy="51.8" r="1.6" fill="#FFFFFF" />
      <ellipse cx="99" cy="54" rx="5.5" ry="6.2" fill={EYE_GREEN} />
      <ellipse cx="99" cy="54" rx="2.2" ry="4.8" fill="#141122" />
      <circle cx="97.2" cy="51.8" r="1.6" fill="#FFFFFF" />
    </g>
  )
}

// Wide-open startled eyes (after a tap): bigger, with small round pupils, plus a "!"
function SurprisedEyes() {
  return (
    <g>
      <ellipse cx="63" cy="53" rx="7.5" ry="8.5" fill={EYE_GREEN} stroke="#0B0A10" strokeWidth="0.8" />
      <circle cx="63" cy="54" r="2.4" fill="#141122" />
      <circle cx="60.6" cy="50.4" r="2" fill="#FFFFFF" />
      <ellipse cx="99" cy="53" rx="7.5" ry="8.5" fill={EYE_GREEN} stroke="#0B0A10" strokeWidth="0.8" />
      <circle cx="99" cy="54" r="2.4" fill="#141122" />
      <circle cx="96.6" cy="50.4" r="2" fill="#FFFFFF" />
      <text x="132" y="30" fill="#FBBF24" fontSize="20" fontWeight="900">
        !
      </text>
    </g>
  )
}

// Happy arched eyes + twinkling stars
function JoyfulEyes() {
  return (
    <g>
      <path d="M56 56 Q63 48 70 56" fill="none" stroke={EYE_GREEN} strokeWidth="3" strokeLinecap="round" />
      <path d="M92 56 Q99 48 106 56" fill="none" stroke={EYE_GREEN} strokeWidth="3" strokeLinecap="round" />
      <motion.path
        d="M28 24 L30 18 L32 24 L38 26 L32 28 L30 34 L28 28 L22 26 Z"
        fill="#FBBF24"
        animate={{ scale: [0.7, 1.2, 0.7], opacity: [0.4, 1, 0.4] }}
        transition={{ duration: 1.5, repeat: Infinity }}
      />
      <motion.path
        d="M138 22 L139.5 17 L141 22 L146 23.5 L141 25 L139.5 30 L138 25 L133 23.5 Z"
        fill="#A78BFA"
        animate={{ scale: [1.1, 0.7, 1.1], opacity: [1, 0.4, 1] }}
        transition={{ duration: 1.8, repeat: Infinity }}
      />
    </g>
  )
}
