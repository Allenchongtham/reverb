import { useState } from 'react'

// One row in a task list: checkbox, title (editable), delete button.
// The parent passes in the task plus functions to call when something changes.
// (Values passed into a component like this are called "props".)
export default function TaskItem({ task, onToggle, onRename, onDelete }) {
  // "State" is data a component remembers between renders.
  // When state changes, React re-draws the component.
  const [isEditing, setIsEditing] = useState(false)
  const [draft, setDraft] = useState(task.title)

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
    <li className="group flex items-center gap-3 rounded-xl px-3 py-2.5 hover:bg-page">
      <input
        type="checkbox"
        checked={task.done}
        onChange={() => onToggle(task.id, !task.done)}
        className="size-5 shrink-0 cursor-pointer accent-accent"
        aria-label={`Mark "${task.title}" as ${task.done ? 'not done' : 'done'}`}
      />

      {isEditing ? (
        <input
          autoFocus
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={saveEdit}
          onKeyDown={handleKeyDown}
          className="min-w-0 flex-1 rounded-lg border border-accent bg-card px-2 py-0.5 outline-none"
        />
      ) : (
        // Double-click the title to edit it
        <span className="min-w-0 flex-1 cursor-text" onDoubleClick={startEditing}>
          <span className={`task-title ${task.done ? 'is-done' : ''}`}>{task.title}</span>
        </span>
      )}

      {/* Buttons fade in on hover (always visible on touch screens via focus) */}
      {!isEditing && (
        <div className="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
          <button
            onClick={startEditing}
            className="rounded-lg px-2 py-1 text-sm text-muted hover:bg-card hover:text-ink"
            aria-label="Edit task"
          >
            ✏️
          </button>
          <button
            onClick={() => onDelete(task.id)}
            className="rounded-lg px-2 py-1 text-sm text-muted hover:bg-card hover:text-ink"
            aria-label="Delete task"
          >
            🗑️
          </button>
        </div>
      )}
    </li>
  )
}
