import { ArrowLeft, CalendarDays } from 'lucide-react'
import CalendarCard from '../components/CalendarCard'
import { isFutureTask } from '../lib/dates'

// The Calendar page: plan tasks for the days ahead and see what's on each day.
// Same top bar style as the Brain page.
export default function Calendar({ tasks, onAdd, onChange, onDelete, onBack }) {
  const plannedAhead = tasks.filter((t) => isFutureTask(t) && !t.done).length

  return (
    <div className="mt-2 space-y-6">
      {/* Top bar */}
      <div className="flex items-center gap-3">
        <button
          onClick={onBack}
          className="inline-flex cursor-pointer items-center gap-2 rounded-2xl border border-surface-border bg-surface px-4 py-2.5 text-xs font-extrabold text-ink transition-all hover:bg-chip sm:text-sm"
        >
          <ArrowLeft className="size-4" /> Back
        </button>
        <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-chip text-chip-ink">
          <CalendarDays className="size-5" />
        </div>
        <div>
          <h2 className="text-2xl font-black tracking-tight">Calendar</h2>
          <p className="text-xs font-semibold text-muted">
            {plannedAhead === 0
              ? 'Plan tasks for the days ahead'
              : `${plannedAhead} task${plannedAhead === 1 ? '' : 's'} planned ahead`}
          </p>
        </div>
      </div>

      <CalendarCard tasks={tasks} onAdd={onAdd} onChange={onChange} onDelete={onDelete} />
    </div>
  )
}
