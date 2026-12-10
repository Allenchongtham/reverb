import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { dayName, toISODate, todayISO } from '../lib/dates'

const WEEKDAY_LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'] // weeks start on Monday

// Selected-day colors for each accent (Daily = amber, Learning/calendar = violet)
const ACCENTS = {
  violet: { selected: 'bg-violet text-white shadow-md shadow-violet/30', today: 'ring-violet/60' },
  amber: { selected: 'bg-amber text-on-amber shadow-md shadow-amber/30', today: 'ring-amber/70' },
}

// A month of days to click on, with arrows to change month. Used by the
// Calendar card and by the snooze picker's "Pick a date", so both look the
// same and follow the light/dark theme (unlike the browser's own date picker).
//
// Props:
//   selected      the chosen day ("2026-11-24"), highlighted
//   onSelect      called with a day when it's clicked
//   isDisabled    optional: (day) => true for days that can't be picked
//   renderDots    optional: (day, isSelected) => small dots under the number
//   describe      optional: (day) => extra text for screen readers, e.g. "2 tasks"
//   accent        'violet' (default) or 'amber'
//   onTitleClick  optional: clicking the month name jumps back to this month
//                 and then calls this (e.g. to select today)
//   compact       smaller rows, for tight spaces like the snooze picker
export default function MonthGrid({ selected, onSelect, isDisabled, renderDots, describe, accent = 'violet', onTitleClick, compact = false }) {
  const today = todayISO()
  const colors = ACCENTS[accent]

  // The month being shown, as its first day. Starts on the selected day's month.
  const [month, setMonth] = useState(() => {
    const start = selected ? new Date(`${selected}T00:00`) : new Date()
    return new Date(start.getFullYear(), start.getMonth(), 1)
  })

  // Build the grid: empty cells until the 1st lands on its weekday, then 1, 2, 3...
  const year = month.getFullYear()
  const monthIndex = month.getMonth()
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate() // day 0 of next month = last day of this one
  const blanks = (month.getDay() + 6) % 7 // how many cells before the 1st (Monday = 0)
  const days = Array.from({ length: daysInMonth }, (_, i) => toISODate(new Date(year, monthIndex, i + 1)))

  function changeMonth(step) {
    setMonth(new Date(year, monthIndex + step, 1))
  }

  function backToThisMonth() {
    const now = new Date()
    setMonth(new Date(now.getFullYear(), now.getMonth(), 1))
    onTitleClick?.() // "?." = only call it if it was given
  }

  const arrow = 'cursor-pointer rounded-full p-1.5 text-muted transition-colors hover:bg-chip hover:text-ink'

  return (
    <div>
      <div className={`flex items-center justify-between ${compact ? 'mb-1' : 'mb-3'}`}>
        <button type="button" onClick={() => changeMonth(-1)} aria-label="Previous month" className={arrow}>
          <ChevronLeft className="size-4" />
        </button>
        <button
          type="button"
          onClick={backToThisMonth}
          title="Back to this month"
          className="cursor-pointer rounded-full px-3 py-1 text-sm font-extrabold transition-colors hover:bg-chip"
        >
          {month.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
        </button>
        <button type="button" onClick={() => changeMonth(1)} aria-label="Next month" className={arrow}>
          <ChevronRight className="size-4" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center">
        {WEEKDAY_LETTERS.map((letter, i) => (
          <span key={i} className="pb-1 text-[11px] font-extrabold text-faint">
            {letter}
          </span>
        ))}

        {Array.from({ length: blanks }, (_, i) => (
          <span key={`blank-${i}`} />
        ))}

        {days.map((day) => {
          const isSelected = day === selected
          const disabled = isDisabled?.(day) ?? false
          const extra = describe?.(day)
          return (
            <button
              key={day}
              type="button"
              onClick={() => onSelect(day)}
              disabled={disabled}
              aria-label={extra ? `${dayName(day)}, ${extra}` : dayName(day)}
              aria-pressed={isSelected}
              className={`flex flex-col items-center justify-center rounded-xl text-xs font-bold transition-colors ${compact ? 'h-7' : 'aspect-square'} ${
                disabled
                  ? 'cursor-not-allowed text-faint opacity-40'
                  : isSelected
                    ? `cursor-pointer ${colors.selected}`
                    : `cursor-pointer hover:bg-chip ${day < today ? 'text-faint' : 'text-ink'} ${
                        day === today ? `ring-2 ring-inset ${colors.today}` : ''
                      }`
              }`}
            >
              {Number(day.slice(8))}
              {/* Space for dots (if any), so every cell has the same height */}
              {renderDots && <span className="mt-0.5 flex h-1.5 gap-0.5">{renderDots(day, isSelected)}</span>}
            </button>
          )
        })}
      </div>
    </div>
  )
}
