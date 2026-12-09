import { useEffect, useState } from 'react'
import {
  addBrainNote,
  addSubtask,
  createTask,
  deleteBrainNote,
  deleteSubtask,
  deleteTask,
  getBrain,
  getTasks,
  updateSubtask,
  updateTask,
} from './api'
import BrainCard from './components/BrainCard'
import DailyPanel from './components/DailyPanel'
import LearningPanel from './components/LearningPanel'
import Mascot from './components/Mascot'
import ProgressCard from './components/ProgressCard'
import Sidebar from './components/Sidebar'
import SkyBackdrop from './components/SkyBackdrop'
import TeachModal from './components/TeachModal'
import UpcomingCard from './components/UpcomingCard'
import About from './pages/About'
import Brain from './pages/Brain'
import Calendar from './pages/Calendar'
import Settings from './pages/Settings'
import { loadText, saveText } from './storage'
import { dayName, isFutureTask } from './dates'
import useFocusTimer from './useFocusTimer'

// How long the cat shows a short message like "Saved to your Brain!" (ms)
const FLASH_DURATION = 3000

// Display name used until you set your own on the Settings page.
// Empty = "no name yet", so nobody gets someone else's name by default.
const DEFAULT_NAME = ''

export default function App() {
  // All tasks from both panels live here, in the top component, because
  // several parts need them: both panels, the progress card, and later the mascot.
  // This is called "lifting state up".
  const [tasks, setTasks] = useState([])
  const [ready, setReady] = useState(false) // true once tasks have loaded
  const [error, setError] = useState('')
  const [page, setPage] = useState('home') // 'home' | 'calendar' | 'brain' | 'settings' | 'about'
  const [mobileTab, setMobileTab] = useState('daily') // which panel phones show
  const [userName, setUserName] = useState(() => loadText('userName', DEFAULT_NAME))
  const [pickedId, setPickedId] = useState(null) // the Spin Wheel's chosen task
  const [brainGroups, setBrainGroups] = useState([]) // notes grouped by topic
  const [teachTask, setTeachTask] = useState(null) // task the "What did you learn?" pop-up is for
  const [flash, setFlash] = useState(null) // short message for the cat to say
  // 'dark' or 'light'. index.html already set it on <html> from last time, so start from that.
  const [theme, setTheme] = useState(document.documentElement.dataset.theme === 'light' ? 'light' : 'dark')

  // The focus timer lives here (not in the Learning panel) so it keeps
  // running when you switch to another page. When time's up, ask what you learned.
  const timer = useFocusTimer((task) => setTeachTask(task))

  // Whenever the theme changes: put it on <html> (index.css swaps every color
  // based on data-theme) and remember it for next time.
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    saveText('theme', theme)
  }, [theme])

  // Opening another page starts at the top (handy when you tap the phone tab
  // bar after scrolling down)
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [page])

  // Load every task and Brain note once when the app starts
  useEffect(() => {
    getTasks()
      .then((loaded) => {
        setTasks(loaded)
        setReady(true)
      })
      .catch(() => setError("Couldn't reach the server. Is Flask running?"))
    getBrain()
      .then(setBrainGroups)
      .catch(() => {}) // the tasks request above already shows the error
  }, [])

  // Clear the cat's short message after a few seconds
  useEffect(() => {
    if (!flash) return
    const id = setTimeout(() => setFlash(null), FLASH_DURATION)
    return () => clearTimeout(id)
  }, [flash])

  // The handlers below call the API, then update the list.
  // `setTasks((prev) => ...)` passes a function that receives the *latest*
  // list. That's safer than using `tasks` directly when updates happen fast.

  // Returns true/false so the panel knows whether to clear its input box
  async function handleAdd(newTask) {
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

  async function handleChange(id, changes) {
    try {
      const updated = await updateTask(id, changes)
      setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)))

      // A learning task was just finished: stop its timer and ask what you learned
      if (updated.panel === 'learning' && changes.done === true) {
        if (timer.task?.id === id) timer.stop()
        setTeachTask(updated)
      }
      return true
    } catch (err) {
      setError(err.message)
      return false
    }
  }

  // Subtasks: the API sends back the whole updated task, so we swap it into the list.
  // `action` is a function that calls the API, e.g. () => addSubtask(5, 'Research')
  async function handleSubtask(action) {
    try {
      const updated = await action()
      setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)))
    } catch (err) {
      setError(err.message)
    }
  }
  const subtaskHandlers = {
    add: (taskId, title) => handleSubtask(() => addSubtask(taskId, title)),
    update: (id, changes) => handleSubtask(() => updateSubtask(id, changes)),
    remove: (id) => handleSubtask(() => deleteSubtask(id)),
  }

  // Snooze: move a task to a later day (or remove its date when `date` is null).
  // A future task leaves today's list, so the cat says where it went.
  async function handleSnooze(task, date) {
    const ok = await handleChange(task.id, { due_date: date })
    if (!ok || !date) return
    if (timer.task?.id === task.id) timer.stop() // stop focusing on a task that's been moved
    if (pickedId === task.id) setPickedId(null) // and forget it as the wheel's pick
    setFlash(`Moved "${task.title}" to ${dayName(date) === 'Tomorrow' ? 'tomorrow' : dayName(date)}`)
  }

  async function handleDelete(id) {
    try {
      await deleteTask(id)
      setTasks((prev) => prev.filter((t) => t.id !== id))
      if (timer.task?.id === id) timer.stop() // don't keep timing a deleted task
    } catch (err) {
      setError(err.message)
    }
  }

  // Save the "What did you learn?" note, refresh the Brain, and let the cat say thanks
  async function handleSaveNote(task, note) {
    try {
      await addBrainNote(task.id, note)
      setBrainGroups(await getBrain())
      setTeachTask(null)
      setFlash(`Saved to your ${task.topic || 'General'} Brain shelf!`)
    } catch (err) {
      setError(err.message)
    }
  }

  // Delete a Brain note, then reload the groups (an emptied topic disappears)
  async function handleDeleteNote(id) {
    try {
      await deleteBrainNote(id)
      setBrainGroups(await getBrain())
    } catch (err) {
      setError(err.message)
    }
  }

  function handleSaveName(name) {
    const finalName = name || DEFAULT_NAME
    setUserName(finalName)
    saveText('userName', finalName)
  }

  // Look up the picked task from the current list. Once it's done or deleted
  // this becomes undefined, so the highlight and announcement go away by themselves.
  const pickedTask = tasks.find((t) => t.id === pickedId && !t.done)

  // What the cat announces, most important first:
  // a short flash message > the task you're focusing on > the wheel's pick
  let announcement = null
  if (flash) announcement = flash
  else if (timer.running) announcement = `Focusing on ${timer.task.title}`
  else if (pickedTask) announcement = `Do this one: ${pickedTask.title}`

  const noteCount = brainGroups.reduce((sum, group) => sum + group.notes.length, 0)

  // Tasks planned for a later day wait in the calendar; everything else is "current"
  // and shows up in the lists, the progress card and the cat's mood.
  const currentTasks = tasks.filter((t) => !isFutureTask(t))
  const dailyTasks = currentTasks.filter((t) => t.panel === 'daily')
  const learningTasks = currentTasks.filter((t) => t.panel === 'learning')
  const countDone = (list) => list.filter((t) => t.done).length

  // Both panels get the same handlers
  const handlers = { onAdd: handleAdd, onChange: handleChange, onDelete: handleDelete, onSubtask: subtaskHandlers, onSnooze: handleSnooze }

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <Sidebar page={page} setPage={setPage} noteCount={noteCount} theme={theme} setTheme={setTheme} />

      {/* pb-28 on phones: room for the bottom tab bar, so it never covers the end of a page */}
      <main className="relative flex-1 overflow-y-auto px-4 pt-6 pb-28 sm:px-8 sm:pt-8 md:pb-8 lg:px-10">
        {/* Moon + stars (dark) or sun + clouds + birds (light), behind everything */}
        <SkyBackdrop theme={theme} />

        {/* relative = drawn above the sky */}
        <div className="relative mx-auto max-w-5xl">
          {error && (
            <p className="mb-4 rounded-2xl border border-red-400/30 bg-red-500/10 px-4 py-2.5 text-sm font-semibold text-red-300 light:text-red-700">
              {error}
            </p>
          )}

          {page === 'settings' && (
            <Settings userName={userName} onSave={handleSaveName} onDone={() => setPage('home')} />
          )}

          {page === 'about' && <About onDone={() => setPage('home')} />}

          {page === 'calendar' && (
            <Calendar
              tasks={tasks}
              onAdd={handleAdd}
              onChange={handleChange}
              onDelete={handleDelete}
              onBack={() => setPage('home')}
            />
          )}

          {page === 'brain' && <Brain groups={brainGroups} onDelete={handleDeleteNote} onBack={() => setPage('home')} />}

          {page === 'home' && (
            <>
              {/* Phone-only tabs to switch panels (hidden on large screens) */}
              <div className="my-4 grid grid-cols-2 rounded-2xl border border-tabs-border bg-tabs p-1.5 lg:hidden">
                <button
                  onClick={() => setMobileTab('daily')}
                  className={`cursor-pointer rounded-xl py-2.5 text-xs font-extrabold transition-all ${
                    mobileTab === 'daily' ? 'bg-amber text-on-amber shadow' : 'text-tab-idle'
                  }`}
                >
                  Daily ({countDone(dailyTasks)}/{dailyTasks.length})
                </button>
                <button
                  onClick={() => setMobileTab('learning')}
                  className={`cursor-pointer rounded-xl py-2.5 text-xs font-extrabold transition-all ${
                    mobileTab === 'learning' ? 'bg-violet text-white shadow' : 'text-tab-idle'
                  }`}
                >
                  Learning ({countDone(learningTasks)}/{learningTasks.length})
                </button>
              </div>

              {/* The cat sits on top of the panels and reacts to today's progress */}
              <Mascot tasks={currentTasks} ready={ready} announcement={announcement} />

              {/* Two panels: side by side on large screens, one at a time on phones */}
              <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
                <div className={`${mobileTab === 'daily' ? 'block' : 'hidden'} lg:block`}>
                  <DailyPanel
                    tasks={dailyTasks}
                    pickedTask={pickedTask}
                    onPick={(task) => setPickedId(task.id)}
                    {...handlers}
                  />
                </div>
                <div className={`${mobileTab === 'learning' ? 'block' : 'hidden'} lg:block`}>
                  <LearningPanel tasks={learningTasks} timer={timer} {...handlers} />
                </div>
              </div>

              {/* Summary cards */}
              <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
                <ProgressCard tasks={currentTasks} />
                <BrainCard groups={brainGroups} onOpen={() => setPage('brain')} />
                {/* What's planned next, with a shortcut to the Calendar page */}
                <div className="lg:col-span-2">
                  <UpcomingCard tasks={tasks} onOpen={() => setPage('calendar')} />
                </div>
              </div>
            </>
          )}
        </div>
      </main>

      {/* "What did you learn?" pop-up (shown when teachTask is set) */}
      <TeachModal task={teachTask} onSave={handleSaveNote} onClose={() => setTeachTask(null)} />
    </div>
  )
}
