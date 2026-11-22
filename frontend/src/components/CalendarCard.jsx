import { AnimatePresence, motion } from 'framer-motion'
import { CalendarDays, Check, Plus, Repeat, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { dayName, isFutureTask, todayISO, weekdayOfISO } from '../dates'
import MonthGrid from './MonthGrid'

// Everything happening on one day ("2026-11-24"):
// tasks planned for that date, plus repeating tasks whose weekday it is
// (only from today onwards; we don't invent repeats in the past).
function tasksOn(day, tasks) {
  const planned = tasks.filter((t) => t.due_date === day)
  const repeating =
    day >= todayISO() ? tasks.filter((t) => !t.due_date && t.repeat_days.includes(weekdayOfISO(day))) : []
  return { planned, repeating }
}

// The mini calendar on the Home page: a month grid with colored dots on busy
// days (amber = Daily, violet = Learning). Click a day to see its tasks and
// plan new ones for it.
export default function CalendarCard({ tasks, onAdd, onChange, onDelete }) {
  const today = todayISO()
  const [selected, setSelected] = useState(today) // the clicked day

  function countOn(day) {
    const { planned, repeating } = tasksOn(day, tasks)
    return planned.length + repeating.length
  }

  const plannedAhead = tasks.filter((t) => isFutureTask(t) && !t.done).length

  return (
    <section className="mt-6 rounded-3xl border border-surface-border bg-surface p-5 sm:p-6 light:shadow-sm">
      {/* Header */}
      <div className="mb-4 flex items-center gap-3.5">
        <div className="flex size-10 items-center justify-center rounded-2xl bg-chip text-chip-ink">
          <CalendarDays className="size-5" />
        </div>
        <div>
          <h3 className="text-sm font-extrabold">Calendar</h3>
          <p className="text-xs font-semibold text-muted">
            {plannedAhead === 0 ? 'Plan tasks for the days ahead' : `${plannedAhead} task${plannedAhead === 1 ? '' : 's'} planned ahead`}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-[minmax(0,320px)_1fr]">
        {/* ---------- Month grid (shared with the snooze picker) ---------- */}
        <MonthGrid
          selected={selected}
          onSelect={setSelected}
          onTitleClick={() => setSelected(today)}
          describe={(day) => {
            const count = countOn(day)
            return count ? `${count} task${count === 1 ? '' : 's'}` : ''
          }}
          renderDots={(day, isSelected) => {
            // Dots for busy days: amber = Daily task, violet = Learning task
            const { planned, repeating } = tasksOn(day, tasks)
            const all = [...planned, ...repeating]
            return (
              <>
                {all.some((t) => t.panel === 'daily') && (
                  <span className={`size-1.5 rounded-full ${isSelected ? 'bg-white' : 'bg-amber'}`} />
                )}
                {all.some((t) => t.panel === 'learning') && (
                  <span className={`size-1.5 rounded-full ${isSelected ? 'bg-white/70' : 'bg-violet'}`} />
                )}
              </>
            )
          }}
        />

        {/* ---------- The chosen day ---------- */}
        {/* key: switching days gives a fresh panel (and an empty "plan" box) */}
        <DayPanel key={selected} day={selected} tasks={tasks} onAdd={onAdd} onChange={onChange} onDelete={onDelete} />
      </div>
    </section>
  )
}

function DayPanel({ day, tasks, onAdd, onChange, onDelete }) {
  const [title, setTitle] = useState('')
  const [panel, setPanel] = useState('daily') // which list the new task goes to
  const { planned, repeating } = tasksOn(day, tasks)
  const canPlan = day >= todayISO() // no planning in the past

  async function handlePlan(event) {
    event.preventDefault()
    const text = title.trim()
    if (!text) return
    const ok = await onAdd({ title: text, panel, due_date: day })
    if (ok) setTitle('')
  }

  return (
    <div className="flex min-w-0 flex-col">
      <h4 className="mb-3 text-base font-extrabold">{dayName(day)}</h4>

      {planned.length === 0 && repeating.length === 0 ? (
        <p className="mb-3 rounded-2xl border border-dashed border-surface-border py-5 text-center text-xs font-semibold text-muted">
          {canPlan ? 'Nothing planned yet. Add something below!' : 'Nothing was planned for this day.'}
        </p>
      ) : (
        <ul className="mb-3 space-y-1.5">
          <AnimatePresence initial={false}>
            {planned.map((task) => (
              <motion.li
                key={task.id}
                layout
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, height: 0 }}
                className="group flex items-center gap-2.5 rounded-xl border border-surface-border bg-sunken px-3 py-2"
              >
                <button
                  onClick={() => onChange(task.id, { done: !task.done })}
                  aria-label={`Mark "${task.title}" as ${task.done ? 'not done' : 'done'}`}
                  className={`flex size-4.5 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 transition-colors ${
                    task.done
                      ? task.panel === 'daily'
                        ? 'border-amber bg-amber text-on-amber'
                        : 'border-violet bg-violet text-white'
                      : `border-faint ${task.panel === 'daily' ? 'hover:border-amber' : 'hover:border-violet'}`
                  }`}
                >
                  {task.done && <Check className="size-2.5 stroke-[3.5]" />}
                </button>
                <span className="min-w-0 flex-1 text-sm font-bold break-words">
                  <span className={`task-title ${task.done ? 'is-done text-faint' : ''}`}>{task.title}</span>
                </span>
                <PanelTag panel={task.panel} />
                <button
                  onClick={() => onDelete(task.id)}
                  title="Delete"
                  aria-label={`Delete "${task.title}"`}
                  className="shrink-0 cursor-pointer rounded-lg p-1 text-red-400 opacity-70 transition-opacity hover:bg-red-500/20 sm:opacity-0 sm:group-hover:opacity-100 light:text-red-500"
                >
                  <Trash2 className="size-3.5" />
                </button>
              </motion.li>
            ))}
          </AnimatePresence>

          {/* Repeating tasks that fall on this weekday (managed from the lists) */}
          {repeating.map((task) => (
            <li
              key={`repeat-${task.id}`}
              title="Repeating task: change it from its list"
              className="flex items-center gap-2.5 rounded-xl border border-dashed border-surface-border px-3 py-2"
            >
              <Repeat className="size-3.5 shrink-0 text-muted" />
              <span className="min-w-0 flex-1 text-sm font-bold break-words text-muted">{task.title}</span>
              <PanelTag panel={task.panel} />
            </li>
          ))}
        </ul>
      )}

      {/* Plan a new task for this day */}
      {canPlan && (
        <form
          onSubmit={handlePlan}
          className="mt-auto flex items-center gap-2 rounded-full border border-surface-border bg-sunken py-1.5 pr-1.5 pl-4 focus-within:border-violet"
        >
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Plan a task..."
            aria-label={`New task for ${dayName(day)}`}
            className="min-w-0 flex-1 bg-transparent text-sm font-bold text-ink placeholder-faint outline-none"
          />
          {/* Daily / Learning switch */}
          <div className="flex shrink-0 rounded-full bg-chip p-0.5 text-[11px] font-extrabold">
            {['daily', 'learning'].map((name) => (
              <button
                key={name}
                type="button"
                onClick={() => setPanel(name)}
                aria-pressed={panel === name}
                className={`cursor-pointer rounded-full px-2.5 py-1 capitalize transition-colors ${
                  panel === name ? (name === 'daily' ? 'bg-amber text-on-amber' : 'bg-violet text-white') : 'text-chip-ink'
                }`}
              >
                {name}
              </button>
            ))}
          </div>
          <button
            type="submit"
            aria-label="Add planned task"
            className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-violet text-white transition-colors hover:bg-violet-hover"
          >
            <Plus className="size-4" />
          </button>
        </form>
      )}
    </div>
  )
}

// Small "Daily" / "Learning" label in the list's color
function PanelTag({ panel }) {
  return (
    <span
      className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-extrabold capitalize ${
        panel === 'daily' ? 'bg-amber/20 text-amber light:text-[#B45309]' : 'bg-violet/15 text-violet'
      }`}
    >
      {panel}
    </span>
  )
}
