import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'

// Decoration behind the main area: a night sky (moon + twinkling stars) in
// dark mode, a day sky (sun + clouds + birds) in light mode.
// It's purely visual: `pointer-events-none` lets clicks pass through it, and
// `aria-hidden` tells screen readers to skip it.

// Star positions: `left` in % of the width, `top` in px (so they stay near
// the top of the page however long it gets), `size` in px, `delay` in s.
const STARS = [
  { left: 3, top: 140, size: 2, delay: 0 },
  { left: 9, top: 260, size: 3, delay: 1.2 },
  { left: 15, top: 30, size: 2, delay: 2.1 },
  { left: 22, top: 110, size: 2, delay: 0.6 },
  { left: 28, top: 20, size: 3, delay: 1.8 },
  { left: 35, top: 75, size: 2, delay: 2.7 },
  { left: 41, top: 18, size: 2, delay: 0.3 },
  { left: 48, top: 95, size: 3, delay: 1.5 },
  { left: 55, top: 40, size: 2, delay: 2.4 },
  { left: 61, top: 12, size: 2, delay: 0.9 },
  { left: 70, top: 60, size: 2, delay: 2 },
  { left: 97, top: 30, size: 3, delay: 1.1 },
  { left: 98, top: 180, size: 2, delay: 2.9 },
  { left: 2, top: 520, size: 2, delay: 1.4 },
  { left: 98, top: 460, size: 2, delay: 0.5 },
  { left: 50, top: 760, size: 2, delay: 2.2 },
  { left: 4, top: 820, size: 3, delay: 0.8 },
  { left: 96, top: 780, size: 2, delay: 1.7 },
  { left: 12, top: 190, size: 2, delay: 2.6 },
  { left: 32, top: 140, size: 3, delay: 0.2 },
  { left: 44, top: 55, size: 2, delay: 1.9 },
  { left: 66, top: 100, size: 3, delay: 0.7 },
  { left: 76, top: 22, size: 2, delay: 2.3 },
  { left: 99, top: 620, size: 3, delay: 1.3 },
  { left: 1, top: 680, size: 2, delay: 2.8 },
  { left: 25, top: 900, size: 2, delay: 0.4 },
  { left: 75, top: 880, size: 3, delay: 1.6 },
]

// Bigger 4-point "sparkle" stars
const SPARKLES = [
  { left: 20, top: 60, size: 12, delay: 0.4 },
  { left: 58, top: 85, size: 10, delay: 1.6 },
  { left: 96, top: 320, size: 11, delay: 2.5 },
  { left: 2, top: 380, size: 9, delay: 1 },
]

// `clearHeader`: true on pages with a title at the top left (all but Home).
// The sun/moon then moves to the right, and the rest of the sky fades out
// around the title (see .sky-clear-header in index.css) so it stays readable.
export default function SkyBackdrop({ theme, clearHeader }) {
  // People can ask their computer for less motion; then the sky stays still
  const still = useReducedMotion()
  // A new key makes AnimatePresence fade from the old sky to the new one
  const layout = clearHeader ? 'clear' : 'full'

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* key: switching theme removes the old sky at once instead of fading it,
          so it doesn't show through the ink splash (lib/inkSwitch.js) */}
      <AnimatePresence key={theme}>
        {theme === 'dark' ? (
          <motion.div key={`night-${layout}`} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.6 }}>
            <NightSky still={still} clearHeader={clearHeader} />
          </motion.div>
        ) : (
          <motion.div key={`day-${layout}`} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.6 }}>
            <DaySky still={still} clearHeader={clearHeader} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// ---------------------------------------------------------------- night

// Where the sun and moon go. Phones: small, top-right, so the tabs don't cover it.
// Bigger screens: large at the top left on Home, medium at the top right elsewhere.
const SUN_MOON_PHONE = 'absolute top-0 right-4 size-10'
const SUN_MOON_RIGHT = `${SUN_MOON_PHONE} sm:top-4 sm:right-[4%] sm:size-20`

function NightSky({ still, clearHeader }) {
  return (
    <>
      {/* Crescent moon with a soft glow */}
      <motion.svg
        viewBox="0 0 100 100"
        className={clearHeader ? SUN_MOON_RIGHT : `${SUN_MOON_PHONE} sm:top-5 sm:right-auto sm:left-[6%] sm:size-24`}
        animate={still ? undefined : { y: [0, -5, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
      >
        <defs>
          <radialGradient id="moonGlow">
            <stop offset="40%" stopColor="#C4B5FD" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#C4B5FD" stopOpacity="0" />
          </radialGradient>
          {/* The crescent = a full circle with a shifted circle cut out of it */}
          <mask id="moonCut">
            <rect width="100" height="100" fill="white" />
            <circle cx="62" cy="40" r="24" fill="black" />
          </mask>
        </defs>
        <circle cx="50" cy="50" r="48" fill="url(#moonGlow)" />
        <circle cx="50" cy="50" r="26" fill="#F5EFFF" mask="url(#moonCut)" />
        {/* a couple of craters */}
        <circle cx="36" cy="58" r="3" fill="#DCD0FA" mask="url(#moonCut)" />
        <circle cx="44" cy="68" r="2" fill="#DCD0FA" mask="url(#moonCut)" />
      </motion.svg>

      <div className={`absolute inset-0 ${clearHeader ? 'sky-clear-header' : ''}`}>
        {/* Tiny dot stars that slowly fade in and out */}
        {STARS.map((star, i) => (
          <motion.span
            key={i}
            className="absolute rounded-full bg-[#E9DFFF] shadow-[0_0_6px_rgba(216,180,254,0.8)]"
            style={{ left: `${star.left}%`, top: star.top, width: star.size, height: star.size }}
            initial={{ opacity: 0.7 }}
            animate={still ? undefined : { opacity: [0.25, 0.9, 0.25] }}
            transition={{ duration: 3, delay: star.delay, repeat: Infinity, ease: 'easeInOut' }}
          />
        ))}

        {/* Sparkle stars that pulse a little */}
        {SPARKLES.map((star, i) => (
          <motion.svg
            key={i}
            viewBox="0 0 20 20"
            className="absolute"
            style={{ left: `${star.left}%`, top: star.top, width: star.size, height: star.size }}
            initial={{ opacity: 0.7 }}
            animate={still ? undefined : { opacity: [0.35, 1, 0.35], scale: [0.85, 1.1, 0.85] }}
            transition={{ duration: 2.6, delay: star.delay, repeat: Infinity, ease: 'easeInOut' }}
          >
            <path d="M10 0 L12 8 L20 10 L12 12 L10 20 L8 12 L0 10 L8 8 Z" fill="#FDE68A" />
          </motion.svg>
        ))}

        {/* A shooting star now and then */}
        {!still && (
          <motion.div
            className="absolute top-10 left-[30%] h-px w-24 bg-gradient-to-r from-transparent to-white"
            style={{ rotate: 25 }}
            initial={{ x: 0, y: 0, opacity: 0 }}
            animate={{ x: [0, 260], y: [0, 120], opacity: [0, 1, 0] }}
            transition={{ duration: 1.2, repeat: Infinity, repeatDelay: 9, delay: 3, ease: 'easeOut' }}
          />
        )}
      </div>
    </>
  )
}

// ---------------------------------------------------------------- day

function DaySky({ still, clearHeader }) {
  return (
    <>
      {/* Soft blue sky at the top that fades into the page color */}
      <div className="absolute inset-x-0 top-0 h-[420px] bg-gradient-to-b from-[#DCEBFF] via-[#EAEEFF]/70 to-transparent" />

      {/* Warm glow in the corner behind the sun */}
      <div className={`absolute -top-32 ${clearHeader ? '-right-32' : '-left-32'} size-96 rounded-full bg-[radial-gradient(circle,rgba(253,186,116,0.35),transparent_65%)]`} />

      {/* Sun: a circle with rays that slowly turn */}
      <div className={clearHeader ? SUN_MOON_RIGHT : `${SUN_MOON_PHONE} sm:top-4 sm:right-auto sm:left-[5%] sm:size-28`}>
        <motion.svg
          viewBox="0 0 100 100"
          className="absolute inset-0"
          animate={still ? undefined : { rotate: 360 }}
          transition={{ duration: 60, repeat: Infinity, ease: 'linear' }}
        >
          {Array.from({ length: 12 }, (_, i) => (
            <rect key={i} x="48" y="4" width="4" height="13" rx="2" fill="#FBBF24" opacity="0.75" transform={`rotate(${i * 30} 50 50)`} />
          ))}
        </motion.svg>
        <svg viewBox="0 0 100 100" className="absolute inset-0">
          <circle cx="50" cy="50" r="26" fill="#FCD34D" />
          <circle cx="50" cy="50" r="20" fill="#FDE68A" />
        </svg>
      </div>

      <div className={`absolute inset-0 ${clearHeader ? 'sky-clear-header' : ''}`}>
        {/* Soft clouds drifting sideways */}
        <Cloud className={clearHeader ? 'top-6 left-[62%] hidden w-36 lg:block' : 'top-6 left-[30%] w-28 sm:w-36'} drift={30} duration={22} still={still} />
        <Cloud className="top-[300px] right-[1%] w-24 opacity-80" drift={-25} duration={26} still={still} />
        <Cloud className="top-[620px] left-[1%] w-20 opacity-70" drift={20} duration={30} still={still} />

        {/* A small flock flying slowly across the top */}
        <motion.div
          className="absolute top-14 left-0 flex items-end gap-3"
          initial={{ x: '25vw' }}
          animate={still ? undefined : { x: ['5vw', '85vw'], y: [0, -14, 6, -8, 0], opacity: [0, 1, 1, 1, 0] }}
          transition={{ duration: 32, repeat: Infinity, ease: 'linear' }}
        >
          <Bird size={30} delay={0} still={still} />
          <Bird size={22} delay={0.3} still={still} className="mb-5" />
          <Bird size={20} delay={0.15} still={still} className="mb-1" />
          <Bird size={16} delay={0.45} still={still} className="mb-7" />
        </motion.div>

        {/* Two birds resting further down, flapping on their own */}
        <div className="absolute top-[150px] left-[60%] flex gap-2 lg:left-[46%]">
          <Bird size={20} delay={0.5} still={still} />
          <Bird size={15} delay={0.9} still={still} className="mt-3" />
        </div>
      </div>
    </>
  )
}

// A fluffy cloud that drifts `drift` px back and forth
function Cloud({ className, drift, duration, still }) {
  return (
    <motion.svg
      viewBox="0 0 120 50"
      className={`absolute drop-shadow-[0_4px_6px_rgba(120,130,200,0.18)] ${className}`}
      animate={still ? undefined : { x: [0, drift, 0] }}
      transition={{ duration, repeat: Infinity, ease: 'easeInOut' }}
    >
      <path
        d="M20 44 C6 44, 4 28, 18 26 C18 12, 38 8, 46 18 C52 6, 76 6, 80 22 C94 16, 110 26, 104 38 C112 44, 104 46, 98 44 Z"
        fill="#FFFFFF"
        stroke="#D6DEF5"
        strokeWidth="1.5"
      />
    </motion.svg>
  )
}

// A simple "v" shaped bird whose wings flap (squashing it up and down)
function Bird({ size, delay, still, className = '' }) {
  return (
    <motion.svg
      viewBox="0 0 24 12"
      width={size}
      height={size / 2}
      className={className}
      animate={still ? undefined : { scaleY: [1, 0.35, 1] }}
      transition={{ duration: 0.9, delay, repeat: Infinity, ease: 'easeInOut' }}
    >
      <path d="M1 3 Q6 0, 12 8 Q18 0, 23 3" fill="none" stroke="#4A4170" strokeWidth="2.2" strokeLinecap="round" />
    </motion.svg>
  )
}
