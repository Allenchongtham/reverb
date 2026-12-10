import { motion } from 'framer-motion'
import { DAY_NAMES, EVERY_DAY, WEEKDAYS, WEEKENDS, sameDays } from '../lib/repeat'
import useRevealOnOpen from '../hooks/useRevealOnOpen'

// Quick choices shown above the day buttons
const PRESETS = [
  { label: 'Every day', days: EVERY_DAY },
  { label: 'Weekdays', days: WEEKDAYS },
  { label: 'Weekends', days: WEEKENDS },
]

// Opens under a task to choose which days it repeats on. Every click saves
// straight away. `days`: the current repeat days ([] = doesn't repeat).
// `styles`: the panel's colors ({ on, off }) so Daily looks amber and Learning violet.
export default function RepeatPicker({ days, styles, onChange, onClose }) {
  const reveal = useRevealOnOpen()
  // Click a day to add it or take it away
  function toggleDay(day) {
    onChange(days.includes(day) ? days.filter((d) => d !== day) : [...days, day].sort())
  }

  const chip = 'cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-extrabold transition-colors'

  return (
    // Slides open (height from 0 to its natural size)
    <motion.div
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: 'auto', opacity: 1 }}
      exit={{ height: 0, opacity: 0 }}
      {...reveal} // scrolls the panel into view once it has opened
      className="overflow-hidden"
    >
      <div className="mt-2.5 space-y-2 border-t border-white/10 pt-2.5 light:border-black/10">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-[11px] font-extrabold opacity-70">Repeat</span>
          {PRESETS.map((preset) => (
            <button
              key={preset.label}
              onClick={() => onChange(preset.days)}
              className={`${chip} ${sameDays(days, preset.days) ? styles.on : styles.off}`}
            >
              {preset.label}
            </button>
          ))}
          <button onClick={() => onChange([])} className={`${chip} ${days.length === 0 ? styles.on : styles.off}`}>
            Never
          </button>
          <button onClick={onClose} className={`ml-auto ${chip} opacity-80 hover:opacity-100`}>
            Done
          </button>
        </div>

        {/* One button per weekday. Pick one day for "weekly", or any mix. */}
        <div className="grid grid-cols-7 gap-1">
          {DAY_NAMES.map((name, day) => (
            <button
              key={name}
              onClick={() => toggleDay(day)}
              aria-pressed={days.includes(day)}
              className={`px-0 ${chip} ${days.includes(day) ? styles.on : styles.off}`}
            >
              {name}
            </button>
          ))}
        </div>
      </div>
    </motion.div>
  )
}
