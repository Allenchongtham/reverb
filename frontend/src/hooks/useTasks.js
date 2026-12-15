import { useEffect, useState } from 'react'
import { addSubtask, createTask, deleteSubtask, deleteTask, getTasks, updateSubtask, updateTask } from '../lib/api'
import { todayISO } from '../lib/dates'

// How often to check whether a new day has started (ms)
const NEW_DAY_CHECK = 60 * 1000

// The task list and everything that changes it, in one custom hook.
// (A custom hook is a function starting with "use" that uses React hooks
// inside it, so a component can share this logic by calling useTasks().)
//
// Every action calls the API first, then updates the list. If the request
// fails, the list stays as it was and `error` explains what went wrong.
// When an action works, setError('') removes any older message.
//
// `setTasks((prev) => ...)` passes a function that receives the *latest*
// list. That's safer than using `tasks` directly when updates happen fast.
export default function useTasks() {
  const [tasks, setTasks] = useState([])
  const [ready, setReady] = useState(false) // true once tasks have loaded
  const [error, setError] = useState('') // shown above the page; '' = no error

  // Load every task once when the app starts
  useEffect(() => {
    getTasks()
      .then((loaded) => {
        setTasks(loaded)
        setReady(true)
      })
      .catch(() => setError("Couldn't reach the server. Is Flask running?"))
  }, [])

  // If the app stays open past midnight, load the tasks again. The API then
  // brings back repeating tasks, and tasks planned for today join the lists.
  useEffect(() => {
    let loadedDay = todayISO() // the day the list on screen belongs to

    function refreshOnNewDay() {
      const today = todayISO()
      if (today === loadedDay) return // still the same day: nothing to do
      getTasks()
        .then((loaded) => {
          setTasks(loaded)
          loadedDay = today
        })
        .catch(() => {}) // loadedDay hasn't changed, so the next check tries again
    }

    // Check every minute, and also right when you come back to this tab,
    // because browsers slow down or pause timers in tabs you aren't looking at.
    const id = setInterval(refreshOnNewDay, NEW_DAY_CHECK)
    document.addEventListener('visibilitychange', refreshOnNewDay)
    return () => {
      clearInterval(id)
      document.removeEventListener('visibilitychange', refreshOnNewDay)
    }
  }, [])

  // Returns true/false so the panel knows whether to clear its input box
  async function add(newTask) {
    try {
      const task = await createTask(newTask)
      setTasks((prev) => [task, ...prev]) // newest first, same as the API
      setError('')
      return true
    } catch (err) {
      setError(err.message)
      return false
    }
  }

  // Returns the updated task, or null if the request failed
  async function change(id, changes) {
    try {
      const updated = await updateTask(id, changes)
      setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)))
      setError('')
      return updated
    } catch (err) {
      setError(err.message)
      return null
    }
  }

  // Returns true if the task was deleted
  async function remove(id) {
    try {
      await deleteTask(id)
      setTasks((prev) => prev.filter((t) => t.id !== id))
      setError('')
      return true
    } catch (err) {
      setError(err.message)
      return false
    }
  }

  // Subtasks: the API sends back the whole updated task, so we swap it into the list.
  // `action` is a function that calls the API, e.g. () => addSubtask(5, 'Research')
  async function changeSubtasks(action) {
    try {
      const updated = await action()
      setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)))
      setError('')
    } catch (err) {
      setError(err.message)
    }
  }
  const subtasks = {
    add: (taskId, title) => changeSubtasks(() => addSubtask(taskId, title)),
    update: (id, changes) => changeSubtasks(() => updateSubtask(id, changes)),
    remove: (id) => changeSubtasks(() => deleteSubtask(id)),
  }

  return { tasks, ready, error, setError, add, change, remove, subtasks }
}
