import { AnimatePresence, motion } from 'framer-motion'
import { Check, Edit3, Play, Repeat, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { nextRepeatLabel, repeatLabel } from '../repeat'
import { topicBadge } from '../topics'
import RepeatPicker from './RepeatPicker'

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
  },
}

// One row in a task list: round checkbox, title (editable), optional topic
// badge, and edit/delete buttons. Values passed in like `task` are "props".
// `onFocus` (optional, Learning panel only): shows a ▶ button that starts the focus timer.
// `onRepeat(id, days)`: sets which weekdays the task repeats on ([] = never).
export default function TaskItem({ task, variant, highlighted, onToggle, onRename, onDelete, onFocus, onRepeat }) {
  // "State" is data a component remembers between renders.
  const [isEditing, setIsEditing] = useState(false)
  const [draft, setDraft] = useState(task.title)
  const [showRepeat, setShowRepeat] = useState(false) // repeat picker open?
  const s = STYLES[variant]
  const repeats = task.repeat_days.length > 0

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
      <div className="flex items-center justify-between gap-2.5">
        <div className="flex min-w-0 flex-1 items-center gap-3">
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
              onBlur={saveEdit}
              onKeyDown={handleKeyDown}
              className={`min-w-0 flex-1 rounded-lg border px-2 py-0.5 text-sm font-bold outline-none ${s.editInput}`}
            />
          ) : (
            <div className="flex min-w-0 items-center gap-2">
              {/* Double-click the title to edit it */}
              <span className="min-w-0 truncate text-sm font-bold" onDoubleClick={startEditing}>
                <span className={`task-title ${task.done ? `is-done ${s.titleDone}` : s.title}`}>
                  {task.title}
                </span>
              </span>
              {task.topic && (
                <span
                  className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold ${topicBadge(task.topic)}`}
                >
                  {task.topic}
                </span>
              )}
              {/* Repeat badge. A finished repeating task says when it comes back. */}
              {repeats && (
                <span
                  title={`Repeats: ${repeatLabel(task.repeat_days)}`}
                  className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-extrabold ${s.repeatBadge}`}
                >
                  <Repeat className="size-2.5" />
                  {task.done ? `Back ${nextRepeatLabel(task.repeat_days)}` : repeatLabel(task.repeat_days)}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Buttons: always visible on phones, appear on hover on bigger screens */}
        {!isEditing && (
          <div className="flex items-center gap-1">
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
              onClick={() => setShowRepeat((open) => !open)}
              title="Repeat"
              aria-label={`Repeat "${task.title}"`}
              aria-expanded={showRepeat}
              className={`cursor-pointer rounded-lg p-1 transition-opacity ${s.editButton} ${
                showRepeat ? 'opacity-100' : 'opacity-70 sm:opacity-0 sm:group-hover:opacity-100'
              }`}
            >
              <Repeat className="size-3.5" />
            </button>
            <button
              onClick={startEditing}
              title="Edit"
              className={`cursor-pointer rounded-lg p-1 opacity-70 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 ${s.editButton}`}
            >
              <Edit3 className="size-3.5" />
            </button>
            <button
              onClick={() => onDelete(task.id)}
              title="Delete"
              className={`cursor-pointer rounded-lg p-1 opacity-70 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 ${s.deleteButton}`}
            >
              <Trash2 className="size-3.5" />
            </button>
          </div>
        )}
      </div>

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
