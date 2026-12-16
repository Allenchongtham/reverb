import { AnimatePresence, motion } from 'framer-motion'
import { AlarmClock, CalendarDays, Check, Edit3, ListChecks, Play, Repeat, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { dayName, todayISO } from '../lib/dates'
import { nextRepeatLabel, repeatLabel } from '../lib/repeat'
import { topicBadge } from '../lib/topics'
import RepeatPicker from './RepeatPicker'
import SnoozePicker from './SnoozePicker'
import SubtaskList from './SubtaskList'

// The Daily panel uses warm "dp-" colors with amber accents and the Learning
// panel uses cool "lp-" colors with violet accents, so a task row has two
// color "variants". The colors themselves switch with the theme (index.css).
const STYLES = {
  daily: {
    row: 'bg-dp-row hover:bg-dp-row-hover border-dp-row-border',
    rowHighlighted: 'bg-dp-row-hl border-amber ring-2 ring-amber/30', // the wheel's pick
    checkDone: 'bg-amber border-amber text-on-amber',
    checkTodo: 'border-dp-check hover:border-amber',
    title: 'text-dp-ink',
    titleDone: 'text-dp-done',
    editInput: 'bg-dp-input border-amber text-dp-ink',
    editButton: 'hover:bg-white/10 light:hover:bg-black/5 text-dp-muted',
    deleteButton: 'hover:bg-red-500/20 text-red-400 light:text-red-500',
    repeatBadge: 'bg-dp-chip text-dp-chip-ink',
    dayOn: 'bg-amber text-on-amber',
    dayOff: 'bg-dp-chip text-dp-chip-ink hover:text-dp-ink',
    stepInput: 'bg-dp-input border-dp-input-border text-dp-ink placeholder-dp-faint focus:border-amber',
  },
  learning: {
    row: 'bg-lp-row hover:bg-lp-row-hover border-lp-row-border',
    rowHighlighted: 'bg-lp-row-hl border-violet',
    checkDone: 'bg-violet border-violet text-white',
    checkTodo: 'border-lp-check hover:border-violet',
    title: 'text-lp-ink',
    titleDone: 'text-lp-done',
    editInput: 'bg-lp-input border-violet text-lp-ink',
    editButton: 'hover:bg-white/10 light:hover:bg-black/5 text-lp-muted',
    deleteButton: 'hover:bg-red-500/20 text-red-400 light:text-red-500',
    repeatBadge: 'bg-lp-chip text-lp-chip-ink',
    dayOn: 'bg-violet text-white',
    dayOff: 'bg-lp-chip text-lp-chip-ink hover:text-lp-ink',
    stepInput: 'bg-lp-input border-lp-input-border text-lp-ink placeholder-lp-faint focus:border-violet',
  },
}

// One row in a task list: round checkbox, title (editable), optional topic
// badge, and edit/delete buttons. Values passed in like `task` are "props".
// `onFocus` (optional, Learning panel only): shows a ▶ button that starts the focus timer.
// `onRepeat(id, days)`: sets which weekdays the task repeats on ([] = never).
// `onSubtask`: { add, update, remove } for the task's checklist steps.
// `onSnooze(task, date)`: moves the task to a later day (null = remove its date).
export default function TaskItem({ task, variant, highlighted, onToggle, onRename, onDelete, onFocus, onRepeat, onSubtask, onSnooze }) {
  // "State" is data a component remembers between renders.
  const [isEditing, setIsEditing] = useState(false)
  const [draft, setDraft] = useState(task.title)
  const [showRepeat, setShowRepeat] = useState(false) // repeat picker open?
  const [showSteps, setShowSteps] = useState(false) // checklist open?
  const [showSnooze, setShowSnooze] = useState(false) // "move to" picker open?
  const s = STYLES[variant]
  const repeats = task.repeat_days.length > 0
  const stepsDone = task.subtasks.filter((step) => step.done).length
  const stepsTotal = task.subtasks.length
  // Planned date: "Today", or "Overdue" if the day has passed and it isn't done
  const overdue = Boolean(task.due_date) && task.due_date < todayISO() && !task.done

  function startEditing() {
    setDraft(task.title)
    setIsEditing(true)
  }

  function saveEdit() {
    const title = draft.trim()
    // Only call the API if the title actually changed and isn't empty
    if (title && title !== task.title) onRename(task.id, title)
    setIsEditing(false)
  }

  function handleKeyDown(event) {
    if (event.key === 'Enter') saveEdit()
    if (event.key === 'Escape') setIsEditing(false)
  }

  return (
    // motion.li is a normal <li> that Framer Motion can animate:
    // it fades/slides in when added, shrinks out when removed, and `layout`
    // makes the other rows glide smoothly into their new positions.
    <motion.li
      layout
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      className={`group rounded-2xl border px-3.5 py-2.5 transition-colors ${highlighted ? s.rowHighlighted : s.row}`}
    >
      {/* flex-wrap: if the buttons don't fit next to the title (narrow phones),
          they move to their own line underneath instead of squashing the title */}
      <div className="flex flex-wrap items-center justify-between gap-x-2.5 gap-y-1.5">
        <div className="flex min-w-[55%] flex-1 items-center gap-3">
          {/* Round checkbox */}
          <button
            onClick={() => onToggle(task.id, !task.done)}
            aria-label={`Mark "${task.title}" as ${task.done ? 'not done' : 'done'}`}
            className={`flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 transition-all ${
              task.done ? s.checkDone : s.checkTodo
            }`}
          >
            {task.done && <Check className="size-3 stroke-[3]" />}
          </button>

          {isEditing ? (
            <input
              autoFocus
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              maxLength={200} // the most the backend accepts
              onBlur={saveEdit}
              onKeyDown={handleKeyDown}
              className={`min-w-0 flex-1 rounded-lg border px-2 py-0.5 text-sm font-bold outline-none ${s.editInput}`}
            />
          ) : (
            // Title on top, small badges (topic, steps, repeat) on a line underneath,
            // so the title gets the whole width even when a task has several badges
            <div className="min-w-0 flex-1">
              {/* Double-click the title to edit it. Long titles wrap onto more lines. */}
              <span className="block text-sm font-bold break-words" onDoubleClick={startEditing}>
                <span className={`task-title ${task.done ? `is-done ${s.titleDone}` : s.title}`}>
                  {task.title}
                </span>
              </span>
              {(task.topic || stepsTotal > 0 || repeats || task.due_date) && (
                <div className="mt-1 flex flex-wrap items-center gap-1.5">
                  {task.topic && (
                    <span
                      className={`max-w-full truncate rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold ${topicBadge(task.topic)}`}
                    >
                      {task.topic}
                    </span>
                  )}
                  {/* Planned date (from the calendar) */}
                  {task.due_date && (
                    <span
                      title={`Planned for ${dayName(task.due_date)}`}
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                        overdue ? 'bg-red-500/15 text-red-400 light:text-red-600' : s.repeatBadge
                      }`}
                    >
                      <CalendarDays className="size-2.5" />
                      {overdue ? `Overdue · ${dayName(task.due_date)}` : dayName(task.due_date)}
                    </span>
                  )}
                  {/* Checklist progress, e.g. "2/4". Click it to open the steps. */}
                  {stepsTotal > 0 && (
                    <button
                      onClick={() => setShowSteps((open) => !open)}
                      title={`${stepsDone} of ${stepsTotal} steps done`}
                      className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-extrabold tabular-nums ${
                        stepsDone === stepsTotal ? s.dayOn : s.repeatBadge
                      }`}
                    >
                      <ListChecks className="size-2.5" />
                      {stepsDone}/{stepsTotal}
                    </button>
                  )}
                  {/* Repeat badge. A finished repeating task says when it comes back. */}
                  {repeats && (
                    <span
                      title={`Repeats: ${repeatLabel(task.repeat_days)}`}
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-extrabold ${s.repeatBadge}`}
                    >
                      <Repeat className="size-2.5" />
                      {task.done ? `Back ${nextRepeatLabel(task.repeat_days)}` : repeatLabel(task.repeat_days)}
                    </span>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Buttons: always visible on touch screens. With a mouse ("mouse:", see index.css)
            they appear on hover, or when you reach them with the Tab key. */}
        {!isEditing && (
          <div className="ml-auto flex items-center gap-1">
            {onFocus && !task.done && (
              <button
                onClick={() => onFocus(task)}
                title="Focus on this task"
                aria-label={`Focus on "${task.title}"`}
                className="flex size-7 cursor-pointer items-center justify-center rounded-full bg-lp-btn text-lp-btn-ink transition-colors hover:bg-violet hover:text-white"
              >
                <Play className="ml-0.5 size-3 fill-current" />
              </button>
            )}
            <button
              onClick={() => setShowSteps((open) => !open)}
              title="Steps"
              aria-label={`Steps for "${task.title}"`}
              aria-expanded={showSteps}
              className={`cursor-pointer rounded-lg p-1 transition-opacity ${s.editButton} ${
                showSteps ? 'opacity-100' : 'opacity-70 mouse:opacity-0 mouse:group-hover:opacity-100 mouse:focus-visible:opacity-100'
              }`}
            >
              <ListChecks className="size-3.5" />
            </button>
            {/* Snooze: only for unfinished tasks (a finished one has nothing left to postpone) */}
            {!task.done && (
              <button
                onClick={() => setShowSnooze((open) => !open)}
                title="Snooze / reschedule"
                aria-label={`Snooze "${task.title}"`}
                aria-expanded={showSnooze}
                className={`cursor-pointer rounded-lg p-1 transition-opacity ${s.editButton} ${
                  showSnooze ? 'opacity-100' : 'opacity-70 mouse:opacity-0 mouse:group-hover:opacity-100 mouse:focus-visible:opacity-100'
                }`}
              >
                <AlarmClock className="size-3.5" />
              </button>
            )}
            <button
              onClick={() => setShowRepeat((open) => !open)}
              title="Repeat"
              aria-label={`Repeat "${task.title}"`}
              aria-expanded={showRepeat}
              className={`cursor-pointer rounded-lg p-1 transition-opacity ${s.editButton} ${
                showRepeat ? 'opacity-100' : 'opacity-70 mouse:opacity-0 mouse:group-hover:opacity-100 mouse:focus-visible:opacity-100'
              }`}
            >
              <Repeat className="size-3.5" />
            </button>
            <button
              onClick={startEditing}
              title="Edit"
              className={`cursor-pointer rounded-lg p-1 opacity-70 transition-opacity mouse:opacity-0 mouse:group-hover:opacity-100 mouse:focus-visible:opacity-100 ${s.editButton}`}
            >
              <Edit3 className="size-3.5" />
            </button>
            <button
              onClick={() => onDelete(task.id)}
              title="Delete"
              className={`cursor-pointer rounded-lg p-1 opacity-70 transition-opacity mouse:opacity-0 mouse:group-hover:opacity-100 mouse:focus-visible:opacity-100 ${s.deleteButton}`}
            >
              <Trash2 className="size-3.5" />
            </button>
          </div>
        )}
      </div>

      <AnimatePresence>
        {showSteps && <SubtaskList task={task} styles={s} onSubtask={onSubtask} />}
      </AnimatePresence>

      <AnimatePresence>
        {showSnooze && !task.done && (
          <SnoozePicker
            task={task}
            styles={{ on: s.dayOn, off: s.dayOff }}
            accent={variant === 'daily' ? 'amber' : 'violet'}
            onSnooze={(date) => {
              setShowSnooze(false)
              onSnooze(task, date)
            }}
            onClose={() => setShowSnooze(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showRepeat && (
          <RepeatPicker
            days={task.repeat_days}
            styles={{ on: s.dayOn, off: s.dayOff }}
            onChange={(days) => onRepeat(task.id, days)}
            onClose={() => setShowRepeat(false)}
          />
        )}
      </AnimatePresence>
    </motion.li>
  )
}
