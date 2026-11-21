import { Brain, Home, Info, Moon, Settings, Sun } from 'lucide-react'

// Left sidebar on desktop, a top bar on phones (the `md:` classes switch it).
// `noteCount` is shown as a little badge next to "Brain".
// `theme` / `setTheme`: the sun/moon switch at the bottom ('dark' or 'light').
// The sidebar itself stays dark in both themes.
export default function Sidebar({ page, setPage, noteCount, theme, setTheme }) {
  // The pages you can switch between
  const NAV_ITEMS = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'brain', label: 'Brain', icon: Brain, count: noteCount },
    { id: 'settings', label: 'Settings', icon: Settings },
    { id: 'about', label: 'About', icon: Info },
  ]

  return (
    <aside className="relative flex w-full shrink-0 justify-between overflow-hidden items-center gap-2 border-b border-sidebar-border bg-sidebar p-4 text-white md:w-60 md:flex-col md:border-r md:border-b-0 md:p-6 lg:w-64">
      {/* Pine-tree silhouette at the bottom (desktop only, just decoration) */}
      <svg
        viewBox="0 0 240 90"
        className="pointer-events-none absolute bottom-0 left-0 hidden w-full opacity-35 md:block"
      >
        <path d="M0 90 L0 58 Q60 40 130 62 T240 48 L240 90 Z" fill="#3B2D71" />
        <polygon points="24,62 32,34 40,62" fill="#120E24" />
        <polygon points="44,66 54,30 64,66" fill="#120E24" />
        <polygon points="68,68 75,42 82,68" fill="#120E24" />
        <polygon points="196,60 205,32 214,60" fill="#120E24" />
      </svg>

      {/* Logo: cat-ears outline + "reverb" */}
      <button
        onClick={() => setPage('home')}
        className="group relative z-10 flex cursor-pointer items-center gap-2.5 md:mt-2 md:flex-col"
      >
        <div className="flex size-11 items-center justify-center rounded-2xl border border-[#5B4B9E] bg-[#2A234D] shadow-[0_0_20px_rgba(139,92,246,0.4)] transition-transform group-hover:scale-105">
          <svg viewBox="0 0 40 36" className="size-7">
            <path
              d="M7 22 L6 7 L15 14 Q20 12.5 25 14 L34 7 L33 22 C33 29, 7 29, 7 22 Z"
              fill="none"
              stroke="#E9D5FF"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <span className="hidden text-xl font-extrabold tracking-tight sm:inline">reverb</span>
      </button>

      {/* Navigation links */}
      <nav className="relative z-10 flex gap-1.5 md:my-8 md:flex-col">
        {NAV_ITEMS.map((item) => {
          // A component stored in a variable must start with a capital letter
          // so React treats <Icon /> as a component, not an HTML tag.
          const Icon = item.icon
          const active = page === item.id
          return (
            <button
              key={item.id}
              onClick={() => setPage(item.id)}
              className={`flex cursor-pointer items-center gap-3 rounded-2xl px-3.5 py-2.5 text-xs font-bold transition-all sm:text-sm ${
                active
                  ? 'border border-[#52468C] bg-[#362E5E] text-white shadow-sm'
                  : 'border border-transparent text-[#B2A9D9] hover:bg-white/5 hover:text-white'
              }`}
            >
              <Icon className="size-4" />
              <span className="hidden sm:inline">{item.label}</span>
              {item.count > 0 && (
                <span className="ml-auto hidden rounded-full bg-violet/30 px-2 py-0.5 text-[11px] font-extrabold text-[#DDD6FE] md:inline-block">
                  {item.count}
                </span>
              )}
            </button>
          )
        })}
      </nav>

      {/* Theme switch: pinned to the bottom on desktop, at the end of the top bar on phones */}
      <ThemeToggle theme={theme} setTheme={setTheme} />

      {/* Motto (desktop only) */}
      <p className="relative z-10 mt-4 hidden text-center text-xs leading-relaxed font-semibold text-[#C7BFEF] md:block">
        Small steps.
        <br />
        Big dreams. ✨
      </p>
    </aside>
  )
}

// Sun / moon pill. The active side is filled in.
function ThemeToggle({ theme, setTheme }) {
  const options = [
    { id: 'light', label: 'Light mode', icon: Sun, active: 'bg-[#FBBF24] text-[#1E1936]' },
    { id: 'dark', label: 'Dark mode', icon: Moon, active: 'bg-violet text-white' },
  ]
  return (
    <div className="relative z-10 flex shrink-0 gap-1 self-center rounded-full border border-[#3A3166] bg-[#2A234D] p-1 md:mt-auto">
      {options.map((option) => {
        const Icon = option.icon
        const isActive = theme === option.id
        return (
          <button
            key={option.id}
            onClick={() => setTheme(option.id)}
            aria-label={option.label}
            aria-pressed={isActive}
            title={option.label}
            className={`flex size-8 cursor-pointer items-center justify-center rounded-full transition-colors ${
              isActive ? option.active : 'text-[#B2A9D9] hover:text-white'
            }`}
          >
            <Icon className="size-4" />
          </button>
        )
      })}
    </div>
  )
}
