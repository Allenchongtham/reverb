import { motion } from 'framer-motion'
import { Check, Edit3, Play, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { topicBadge } from '../topics'

// The Daily panel is a warm plum card with amber accents and the Learning
// panel is a cool indigo card with violet accents, so a task row has two
// color "variants". Everything else is shared.
const STYLES = {
  daily: {
    row: 'bg-[#241A2B]/85 hover:bg-[#2D2135] border-[#3E2C45]',
    rowHighlighted: 'bg-[#3A2A1A] border-[#F59E0B] ring-2 ring-[#F59E0B]/30', // amber, for the wheel's pick
    checkDone: 'bg-[#F6B253] border-[#F6B253] text-[#2A1B0C]',
    checkTodo: 'border-[#7A5F78] hover:border-[#F6B253]',
    title: 'text-[#FBF3EA]',
    titleDone: 'text-[#8C7487]',
    editInput: 'bg-[#1A1220] border-[#F6B253] text-white',
    editButton: 'hover:bg-white/10 text-[#C9B3C4]',
    deleteButton: 'hover:bg-red-500/20 text-red-400',
  },
  learning: {
    row: 'bg-[#19142E]/85 hover:bg-[#221C3D] border-[#2F2757]',
    rowHighlighted: 'bg-[#2D2457] border-[#8B5CF6]',
    checkDone: 'bg-[#7C5CFF] border-[#7C5CFF] text-white',
    checkTodo: 'border-[#5C518F] hover:border-[#A78BFA]',
    title: 'text-[#F5F3FF]',
    titleDone: 'text-[#6E6599]',
    editInput: 'bg-[#141124] border-[#8B5CF6] text-white',
    editButton: 'hover:bg-white/10 text-[#A69ED1]',
    deleteButton: 'hover:bg-red-500/20 text-red-400',
  },
}

// One row in a task list: round checkbox, title (editable), optional topic
// badge, and edit/delete buttons. Values passed in like `task` are "props".
// `onFocus` (optional, Learning panel only): shows a ▶ button that starts the focus timer.
export default function TaskItem({ task, variant, highlighted, onToggle, onRename, onDelete, onFocus }) {
  // "State" is data a component remembers between renders.
  const [isEditing, setIsEditing] = useState(false)
  const [draft, setDraft] = useState(task.title)
  const s = STYLES[variant]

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
      className={`group flex items-center justify-between gap-2.5 rounded-2xl border px-3.5 py-2.5 transition-colors ${highlighted ? s.rowHighlighted : s.row}`}
    >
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
          </div>
        )}
      </div>

      {/* Buttons: always visible on phones, appear on hover on bigger screens */}
      {!isEditing && (
        <div className="flex items-center gap-1">
          {onFocus && !task.done && (
            <button
              onClick={() => onFocus(task)}
              title="Focus 25 min on this task"
              aria-label={`Focus on "${task.title}"`}
              className="flex size-7 cursor-pointer items-center justify-center rounded-full bg-[#2E2654] text-[#DDD6FE] transition-colors hover:bg-violet hover:text-white"
            >
              <Play className="ml-0.5 size-3 fill-current" />
            </button>
          )}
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
    </motion.li>
  )
}
