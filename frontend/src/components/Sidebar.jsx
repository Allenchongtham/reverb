import { motion, useReducedMotion } from 'framer-motion'
import { Brain, CalendarDays, Home, Info, Moon, Settings, Sun } from 'lucide-react'
import { Link, NavLink } from 'react-router'
import { inkSwitch } from '../lib/inkSwitch'

// The pages you can switch between (used by the sidebar and the phone tab bar).
// `to` is the page's address, e.g. /calendar.
function navItems(noteCount) {
  return [
    { to: '/', label: 'Home', icon: Home },
    { to: '/calendar', label: 'Calendar', icon: CalendarDays },
    { to: '/brain', label: 'Brain', icon: Brain, count: noteCount },
    { to: '/settings', label: 'Settings', icon: Settings },
    { to: '/about', label: 'About', icon: Info },
  ]
}

// Navigation. Two layouts, switched by the `md:` (768px and wider) classes:
// - Computers: a sidebar on the left with links, the theme switch and the motto.
// - Phones: a slim bar at the top (logo + theme switch) and a tab bar fixed
//   to the bottom of the screen, where thumbs can reach it, like most phone apps.
// `noteCount` is shown as a little badge on "Brain".
// `theme` / `setTheme`: the sun/moon switch ('dark' or 'light').
// The navigation stays dark in both themes.
//
// The links are NavLinks: real links (so you can open one in a new tab) that
// know whether they point at the page you're on. They pass `isActive` to
// their className function and set aria-current="page" for screen readers.
// `end` on Home makes "/" match only Home, not every address that starts with "/".
export default function Sidebar({ noteCount, theme, setTheme }) {
  const items = navItems(noteCount)

  return (
    <>
      {/* ---------- Phones: slim top bar ---------- */}
      <header className="flex items-center justify-between border-b border-sidebar-border bg-sidebar px-4 py-2.5 text-white md:hidden">
        <Logo small />
        <ThemeToggle theme={theme} setTheme={setTheme} small />
      </header>

      {/* ---------- Phones: tab bar at the bottom ---------- */}
      {/* pb-[env(...)] keeps it above the iPhone home bar when installed as an app */}
      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-sidebar-border bg-sidebar/95 px-1 pt-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] text-white backdrop-blur md:hidden"
      >
        {items.map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `relative flex cursor-pointer flex-col items-center gap-0.5 rounded-xl py-1 text-[10px] font-bold transition-colors ${
                  isActive ? 'text-white' : 'text-[#B2A9D9]'
                }`
              }
            >
              {/* Children can be a function too, to get `isActive` here */}
              {({ isActive }) => (
                <>
                  {/* The active tab's icon sits in a small violet pill */}
                  <span
                    className={`flex h-7 w-12 items-center justify-center rounded-full transition-colors ${isActive ? 'bg-violet' : ''}`}
                  >
                    <Icon className="size-4.5" />
                  </span>
                  {item.label}
                  {item.count > 0 && (
                    <span className="absolute top-0 right-[calc(50%-1.4rem)] min-w-4 rounded-full bg-amber px-1 text-[9px] leading-4 font-extrabold text-on-amber">
                      {item.count}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          )
        })}
      </nav>

      {/* ---------- Computers: sidebar ---------- */}
      <aside className="relative hidden w-60 shrink-0 flex-col items-center overflow-hidden border-r border-sidebar-border bg-sidebar p-6 text-white md:flex lg:w-64">
        {/* Pine-tree silhouette at the bottom (just decoration) */}
        <svg viewBox="0 0 240 90" className="pointer-events-none absolute bottom-0 left-0 w-full opacity-35">
          <path d="M0 90 L0 58 Q60 40 130 62 T240 48 L240 90 Z" fill="#3B2D71" />
          <polygon points="24,62 32,34 40,62" fill="#120E24" />
          <polygon points="44,66 54,30 64,66" fill="#120E24" />
          <polygon points="68,68 75,42 82,68" fill="#120E24" />
          <polygon points="196,60 205,32 214,60" fill="#120E24" />
        </svg>

        <div className="mt-2">
          <Logo />
        </div>

        {/* Navigation links */}
        <nav className="relative z-10 my-8 flex flex-col gap-1.5">
          {items.map((item) => {
            // A component stored in a variable must start with a capital letter
            // so React treats <Icon /> as a component, not an HTML tag.
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `flex cursor-pointer items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-bold transition-all ${
                    isActive
                      ? 'border border-[#52468C] bg-[#362E5E] text-white shadow-sm'
                      : 'border border-transparent text-[#B2A9D9] hover:bg-white/5 hover:text-white'
                  }`
                }
              >
                <Icon className="size-4" />
                <span>{item.label}</span>
                {item.count > 0 && (
                  <span className="ml-auto rounded-full bg-violet/30 px-2 py-0.5 text-[11px] font-extrabold text-[#DDD6FE]">
                    {item.count}
                  </span>
                )}
              </NavLink>
            )
          })}
        </nav>

        {/* Theme switch, pinned to the bottom */}
        <div className="mt-auto">
          <ThemeToggle theme={theme} setTheme={setTheme} />
        </div>

        {/* Motto */}
        <p className="relative z-10 mt-4 text-center text-xs leading-relaxed font-semibold text-[#C7BFEF]">
          Small steps.
          <br />
          Big dreams.
        </p>
      </aside>
    </>
  )
}

// Cat-ears logo + "reverb", linking to Home. `small`: the compact phone version, side by side.
function Logo({ small = false }) {
  return (
    <Link
      to="/"
      className={`group relative z-10 flex cursor-pointer items-center ${small ? 'gap-2' : 'flex-col gap-2.5'}`}
    >
      <div
        className={`flex items-center justify-center border border-[#5B4B9E] bg-[#2A234D] shadow-[0_0_20px_rgba(139,92,246,0.4)] transition-transform group-hover:scale-105 ${
          small ? 'size-8 rounded-xl' : 'size-11 rounded-2xl'
        }`}
      >
        <svg viewBox="0 0 40 36" className={small ? 'size-5' : 'size-7'}>
          <path
            d="M7 22 L6 7 L15 14 Q20 12.5 25 14 L34 7 L33 22 C33 29, 7 29, 7 22 Z"
            fill="none"
            stroke="#E9D5FF"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <span className={`font-extrabold tracking-tight ${small ? 'text-lg' : 'text-xl'}`}>reverb</span>
    </Link>
  )
}

// The colored drop behind the active icon moves like liquid. Its two edges move
// separately: the front edge shoots ahead and the back edge follows a moment
// later, so the drop stretches and then pulls itself round again.
const FRONT_EDGE = { duration: 0.22, ease: 'easeOut' }
const BACK_EDGE = { type: 'spring', stiffness: 380, damping: 22, delay: 0.14 } // spring = a little wobble
const SQUEEZE = { duration: 0.45, times: [0, 0.4, 1] } // thinner while it's stretched

// Where the drop sits for each theme. `size`: the width of one button in px.
// 4 = the space around the buttons, 8 = that plus the gap between them.
function dropPositions(size, still) {
  const near = 4
  const far = size + 8
  const instant = { duration: 0 } // for people who ask for less motion
  return {
    // Moving left to the sun: the left edge is in front
    light: {
      left: near,
      right: far,
      scaleY: [1, 0.72, 1],
      backgroundColor: '#FBBF24',
      transition: still ? instant : { left: FRONT_EDGE, right: BACK_EDGE, scaleY: SQUEEZE, backgroundColor: { duration: 0.3 } },
    },
    // Moving right to the moon: the right edge is in front
    dark: {
      left: far,
      right: near,
      scaleY: [1, 0.72, 1],
      backgroundColor: '#7C5CFF',
      transition: still ? instant : { left: BACK_EDGE, right: FRONT_EDGE, scaleY: SQUEEZE, backgroundColor: { duration: 0.3 } },
    },
  }
}

// Sun / moon pill. A colored drop marks the active side. `small`: the phone version.
// The new theme spreads over the page like ink, starting from the clicked button.
function ThemeToggle({ theme, setTheme, small = false }) {
  const options = [
    { id: 'light', label: 'Light mode', icon: Sun, active: 'text-[#1E1936]' },
    { id: 'dark', label: 'Dark mode', icon: Moon, active: 'text-white' },
  ]
  const still = useReducedMotion()
  return (
    // "theme-toggle": keeps the button on top of the ink splash (see index.css)
    <div className="theme-toggle relative z-10 flex shrink-0 gap-1 rounded-full border border-[#3A3166] bg-[#2A234D] p-1">
      {/* initial={false}: no animation when the page first loads */}
      <motion.span
        aria-hidden="true"
        variants={dropPositions(small ? 28 : 32, still)}
        initial={false}
        animate={theme}
        className="absolute inset-y-1 rounded-full"
      />
      {options.map((option) => {
        const Icon = option.icon
        const isActive = theme === option.id
        return (
          <button
            key={option.id}
            onClick={(event) => {
              if (!isActive) inkSwitch(event.currentTarget, () => setTheme(option.id))
            }}
            aria-label={option.label}
            aria-pressed={isActive}
            title={option.label}
            className={`relative flex cursor-pointer items-center justify-center rounded-full transition-colors ${small ? 'size-7' : 'size-8'} ${
              isActive ? option.active : 'text-[#B2A9D9] hover:text-white'
            }`}
          >
            <Icon className={small ? 'size-3.5' : 'size-4'} />
          </button>
        )
      })}
    </div>
  )
}
