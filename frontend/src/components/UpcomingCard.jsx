import { CalendarDays } from 'lucide-react'
import { dayName, isFutureTask } from '../lib/dates'

// "Upcoming" summary card on the Home page: how many tasks are planned for
// later days and which one is next, with a button to the Calendar page.
// Same style as the "Your Brain" card.
export default function UpcomingCard({ tasks, onOpen }) {
  // Unfinished tasks planned for a later day, soonest first.
  // "2026-11-24" text sorts in date order, so a plain text comparison works.
  const upcoming = tasks
    .filter((t) => isFutureTask(t) && !t.done)
    .sort((a, b) => a.due_date.localeCompare(b.due_date))
  const next = upcoming[0]

  return (
    <div className="flex items-center justify-between gap-4 rounded-3xl border border-surface-border bg-surface px-5 py-4 light:shadow-sm">
      <div className="flex min-w-0 items-center gap-3.5">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-chip text-chip-ink">
          <CalendarDays className="size-5" />
        </div>
        <div className="min-w-0">
          <h3 className="text-sm font-extrabold">Upcoming</h3>
          <p className="truncate text-xs font-semibold text-muted">
            {next
              ? `${upcoming.length} planned • Next: ${next.title}, ${dayName(next.due_date)}`
              : 'Nothing planned for the days ahead'}
          </p>
        </div>
      </div>

      <button
        onClick={onOpen}
        className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-surface-border bg-chip px-4 py-2 text-xs font-extrabold text-chip-ink transition-colors hover:bg-violet hover:text-white"
      >
        {next ? 'Calendar' : 'Plan ahead'} <span>→</span>
      </button>
    </div>
  )
}
