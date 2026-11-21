import { useEffect, useState } from 'react'
import { createTask, deleteTask, getTasks, updateTask } from '../api'
import TaskItem from './TaskItem'

const FILTERS = ['All', 'Active', 'Done']

export default function DailyPanel() {
  const [tasks, setTasks] = useState([])
  const [newTitle, setNewTitle] = useState('')
  const [filter, setFilter] = useState('All')
  const [error, setError] = useState('')

  // useEffect runs code *after* the component appears on screen.
  // The empty [] means "only once", so we load the tasks one time on startup.
  useEffect(() => {
    getTasks('daily')
      .then(setTasks)
      .catch(() => setError("Couldn't reach the server. Is Flask running?"))
  }, [])

  // Each handler calls the API, then updates our local list with the result.
  // We never change `tasks` directly; we build a new array (React needs that
  // to notice the change).

  async function handleAdd(event) {
    event.preventDefault() // stop the form from reloading the page
    const title = newTitle.trim()
    if (!title) return
    try {
      const task = await createTask({ title, panel: 'daily' })
      setTasks([task, ...tasks]) // newest first, same as the API
      setNewTitle('')
      setError('')
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleChange(id, changes) {
    try {
      const updated = await updateTask(id, changes)
      setTasks(tasks.map((t) => (t.id === id ? updated : t)))
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleDelete(id) {
    try {
      await deleteTask(id)
      setTasks(tasks.filter((t) => t.id !== id))
    } catch (err) {
      setError(err.message)
    }
  }

  // Work out which tasks to show based on the selected filter
  const visibleTasks = tasks.filter((t) => {
    if (filter === 'Active') return !t.done
    if (filter === 'Done') return t.done
    return true
  })
  const doneCount = tasks.filter((t) => t.done).length

  return (
    <section className="rounded-3xl bg-card p-6 shadow-lg shadow-black/5">
      <header className="mb-4 flex items-baseline justify-between">
        <h2 className="text-xl font-extrabold">☀️ Daily</h2>
        <span className="text-sm text-muted">
          {doneCount}/{tasks.length} done
        </span>
      </header>

      {/* Add-task form */}
      <form onSubmit={handleAdd} className="mb-4 flex gap-2">
        <input
          value={newTitle}
          onChange={(event) => setNewTitle(event.target.value)}
          placeholder="Add a daily task..."
          className="min-w-0 flex-1 rounded-xl border border-black/10 bg-page px-4 py-2.5 outline-none focus:border-accent"
        />
        <button
          type="submit"
          className="rounded-xl bg-accent px-4 py-2.5 font-bold text-white hover:bg-accent-dark"
        >
          Add
        </button>
      </form>

      {/* Filter buttons */}
      <div className="mb-3 flex gap-1 rounded-xl bg-page p-1">
        {FILTERS.map((name) => (
          <button
            key={name}
            onClick={() => setFilter(name)}
            className={`flex-1 rounded-lg py-1.5 text-sm font-semibold transition-colors ${
              filter === name ? 'bg-card text-ink shadow-sm' : 'text-muted hover:text-ink'
            }`}
          >
            {name}
          </button>
        ))}
      </div>

      {error && <p className="mb-3 rounded-xl bg-red-50 px-4 py-2 text-sm text-red-700">{error}</p>}

      {/* Task list. `key` helps React track which row is which. */}
      {visibleTasks.length > 0 ? (
        <ul className="space-y-1">
          {visibleTasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              onToggle={(id, done) => handleChange(id, { done })}
              onRename={(id, title) => handleChange(id, { title })}
              onDelete={handleDelete}
            />
          ))}
        </ul>
      ) : (
        <p className="py-8 text-center text-muted">
          {tasks.length === 0 ? 'No tasks yet. Add one above!' : `No ${filter.toLowerCase()} tasks.`}
        </p>
      )}
    </section>
  )
}
