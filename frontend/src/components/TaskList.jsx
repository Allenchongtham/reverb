import { AnimatePresence } from 'framer-motion'
import TaskItem from './TaskItem'

const FILTERS = ['all', 'active', 'done']

// The filter pills + the list of tasks. Shared by both panels.
// `filter` and `setFilter` come from the panel, so each panel keeps its own filter.
// `highlightId` (optional): the id of a task to highlight, e.g. the Spin Wheel's pick.
// `onFocus` (optional): passed to each row to show a ▶ focus button.
export default function TaskList({ tasks, filter, setFilter, variant, emptyLabel, highlightId, onChange, onDelete, onFocus, onSubtask, onSnooze }) {
  // Work out which tasks to show based on the selected filter
  const visibleTasks = tasks.filter((t) => {
    if (filter === 'active') return !t.done
    if (filter === 'done') return t.done
    return true
  })

  const isDaily = variant === 'daily'
  const pillActive = isDaily
    ? 'bg-amber text-on-amber shadow-sm'
    : 'bg-lp-pill text-white border border-lp-pill-border'
  const pillIdle = isDaily
    ? 'bg-dp-chip text-dp-chip-ink hover:text-dp-ink'
    : 'bg-lp-chip text-lp-chip-ink hover:text-lp-ink'

  return (
    <>
      {/* Filter pills */}
      <div className="mb-3.5 flex items-center gap-1.5">
        {FILTERS.map((name) => (
          <button
            key={name}
            onClick={() => setFilter(name)}
            className={`cursor-pointer rounded-full px-3.5 py-1 text-xs font-extrabold capitalize transition-all ${
              filter === name ? pillActive : pillIdle
            }`}
          >
            {name}
          </button>
        ))}
      </div>

      {visibleTasks.length > 0 ? (
        // AnimatePresence lets rows play their "exit" animation before React
        // removes them. `key` helps React track which row is which.
        <ul className="mb-4 max-h-[300px] space-y-2 overflow-y-auto pr-1">
          <AnimatePresence initial={false}>
            {visibleTasks.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                variant={variant}
                highlighted={task.id === highlightId}
                onToggle={(id, done) => onChange(id, { done })}
                onRename={(id, title) => onChange(id, { title })}
                onRepeat={(id, repeat_days) => onChange(id, { repeat_days })}
                onDelete={onDelete}
                onFocus={onFocus}
                onSubtask={onSubtask}
                onSnooze={onSnooze}
              />
            ))}
          </AnimatePresence>
        </ul>
      ) : (
        <p className={`mb-4 py-6 text-center text-xs font-bold ${isDaily ? 'text-dp-faint' : 'text-lp-faint'}`}>
          {tasks.length === 0 ? `No ${emptyLabel} yet. Add one below!` : `No ${filter} ${emptyLabel} here.`}
        </p>
      )}
    </>
  )
}
