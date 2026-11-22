import { motion } from 'framer-motion'
import { addDays, formatDay, nextMonday, nextWeekend, todayISO } from '../dates'
import useRevealOnOpen from '../useRevealOnOpen'

// Opens under a task to move it to a later day ("snooze" it). The task then
// leaves today's list, waits in the calendar, and comes back on that day.
// `onSnooze(date)`: date is "YYYY-MM-DD", or null to remove a planned date.
// `styles`: the panel's colors ({ on, off }) so Daily looks amber and Learning violet.
export default function SnoozePicker({ task, styles, onSnooze, onClose }) {
  const reveal = useRevealOnOpen()
  const tomorrow = addDays(todayISO(), 1)

  // Quick choices. Two of them can land on the same day (on a Sunday,
  // "next week" is also "tomorrow"), so we keep only the first of each date.
  const choices = [
    { label: 'Tomorrow', date: tomorrow },
    { label: 'This weekend', date: nextWeekend() },
    { label: 'Next week', date: nextMonday() },
  ].filter((choice, index, all) => all.findIndex((c) => c.date === choice.date) === index)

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
          <span className="mr-1 text-[11px] font-extrabold opacity-70">Move to</span>
          {choices.map((choice) => (
            <button
              key={choice.label}
              onClick={() => onSnooze(choice.date)}
              title={formatDay(choice.date)}
              className={`${chip} ${styles.off}`}
            >
              {choice.label} <span className="opacity-60">· {formatDay(choice.date)}</span>
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {/* Any day you like. The browser shows its own calendar for this box.
              `min` stops you from picking today or a past day. */}
          <label className={`inline-flex items-center gap-2 ${chip} ${styles.off}`}>
            Pick a date
            <input
              type="date"
              min={tomorrow}
              aria-label={`Move "${task.title}" to a date`}
              onChange={(event) => {
                if (event.target.value >= tomorrow) onSnooze(event.target.value)
              }}
              className="cursor-pointer bg-transparent text-[11px] font-bold outline-none"
            />
          </label>

          {/* A task that already has a date (e.g. an overdue one) can lose it instead */}
          {task.due_date && (
            <button onClick={() => onSnooze(null)} className={`${chip} ${styles.off}`}>
              Remove date
            </button>
          )}
          <button onClick={onClose} className={`ml-auto ${chip} opacity-80 hover:opacity-100`}>
            Cancel
          </button>
        </div>
      </div>
    </motion.div>
  )
}
