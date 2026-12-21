import { useEffect, useState } from 'react'
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router'
import { addBrainNote, deleteBrainNote, getBrain } from './lib/api'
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
import { loadText, saveText } from './lib/storage'
import { dayName, isFutureTask } from './lib/dates'
import { getGreeting } from './lib/greeting'
import useFocusTimer from './hooks/useFocusTimer'
import useTabTitle from './hooks/useTabTitle'
import useTasks from './hooks/useTasks'

// How long the cat shows a short message like "Saved to your Brain!" (ms)
const FLASH_DURATION = 3000

// Display name used until you set your own on the Settings page.
// Empty = "no name yet", so nobody gets someone else's name by default.
const DEFAULT_NAME = ''

export default function App() {
  // All tasks from both panels, loaded and changed through useTasks().
  // They live here, in the top component, because several parts need them:
  // both panels, the cat, the cards and the calendar ("lifting state up").
  const { tasks, ready, error, setError, add, change, remove, subtasks } = useTasks()
  const [mobileTab, setMobileTab] = useState('daily') // which panel phones show
  const [userName, setUserName] = useState(() => loadText('userName', DEFAULT_NAME))
  const [pickedId, setPickedId] = useState(null) // the Spin Wheel's chosen task
  const [brainGroups, setBrainGroups] = useState([]) // notes grouped by topic
  const [teachTask, setTeachTask] = useState(null) // task the "What did you learn?" pop-up is for
  const [timeUp, setTimeUp] = useState(false) // true while that pop-up is open because the timer ended
  // Short message for the cat to say. It starts as a hello: "Good morning, Sam!"
  const [flash, setFlash] = useState(() => getGreeting(userName))
  // 'dark' or 'light'. index.html already set it on <html> from last time, so start from that.
  const [theme, setTheme] = useState(document.documentElement.dataset.theme === 'light' ? 'light' : 'dark')

  // Which page we're on comes from the address bar (like /calendar), not from
  // state, so the back button and links work. navigate('/brain') opens a page.
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const goHome = () => navigate('/')

  // The focus timer lives here (not in the Learning panel) so it keeps
  // running when you switch to another page. When time's up, ask what you learned.
  const timer = useFocusTimer(tasks, (task) => {
    setTeachTask(task)
    setTimeUp(true)
  })
  useTabTitle(timer, timeUp ? teachTask : null) // shows the countdown, or "Time's up!", in the browser tab

  // Close the "What did you learn?" pop-up
  function closeTeach() {
    setTeachTask(null)
    setTimeUp(false)
  }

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
  }, [pathname])

  // Load the Brain notes once when the app starts (useTasks loads the tasks)
  useEffect(() => {
    getBrain()
      .then(setBrainGroups)
      .catch(() => {}) // the tasks request already shows the error
  }, [])

  // Clear the cat's short message after a few seconds. The countdown only runs
  // while the cat is on screen (tasks loaded, Home page), so no message is missed.
  const catVisible = ready && pathname === '/'
  useEffect(() => {
    if (!flash || !catVisible) return
    const id = setTimeout(() => setFlash(null), FLASH_DURATION)
    return () => clearTimeout(id)
  }, [flash, catVisible])

  // useTasks() saves the change; these add what else should happen in the app.

  // Returns true/false so callers (like snooze) know whether it worked
  async function handleChange(id, changes) {
    const updated = await change(id, changes)
    if (!updated) return false
    // A learning task was just finished: stop its timer and ask what you learned
    if (updated.panel === 'learning' && changes.done === true) {
      if (timer.task?.id === id) timer.stop()
      setTeachTask(updated)
    }
    return true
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
    const deleted = await remove(id)
    if (deleted && timer.task?.id === id) timer.stop() // don't keep timing a deleted task
  }

  // Save the "What did you learn?" note, refresh the Brain, and let the cat say thanks
  async function handleSaveNote(task, note) {
    try {
      await addBrainNote(task.id, note)
      setBrainGroups(await getBrain())
      closeTeach()
      setError('')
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
      setError('')
    } catch (err) {
      setError(err.message)
    }
  }

  function handleSaveName(name) {
    const finalName = name || DEFAULT_NAME
    setUserName(finalName)
    saveText('userName', finalName)
    // Only for a new name, not when you press Save without changing it
    if (finalName && finalName !== userName) setFlash(`Nice to meet you, ${finalName}!`)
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
  const handlers = { onAdd: add, onChange: handleChange, onDelete: handleDelete, onSubtask: subtasks, onSnooze: handleSnooze }

  // The Home page: both panels, the cat and the summary cards
  const homePage = (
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
      <Mascot tasks={currentTasks} ready={ready} announcement={announcement} userName={userName} />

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
        <BrainCard groups={brainGroups} onOpen={() => navigate('/brain')} />
        {/* What's planned next, with a shortcut to the Calendar page */}
        <div className="lg:col-span-2">
          <UpcomingCard tasks={tasks} onOpen={() => navigate('/calendar')} />
        </div>
      </div>
    </>
  )

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <Sidebar noteCount={noteCount} theme={theme} setTheme={setTheme} />

      {/* pb-28 on phones: room for the bottom tab bar, so it never covers the end of a page */}
      <main className="relative flex-1 overflow-y-auto px-4 pt-6 pb-28 sm:px-8 sm:pt-8 md:pb-8 lg:px-10">
        {/* Moon + stars (dark) or sun + clouds + birds (light), behind everything */}
        <SkyBackdrop theme={theme} clearHeader={pathname !== '/'} />

        {/* relative = drawn above the sky */}
        <div className="relative mx-auto max-w-5xl">
          {error && (
            <p className="mb-4 rounded-2xl border border-red-400/30 bg-red-500/10 px-4 py-2.5 text-sm font-semibold text-red-300 light:text-red-700">
              {error}
            </p>
          )}

          {/* Show the page that matches the address. Unknown addresses go home. */}
          <Routes>
            <Route path="/" element={homePage} />
            <Route
              path="/calendar"
              element={<Calendar tasks={tasks} onAdd={add} onChange={handleChange} onDelete={handleDelete} onBack={goHome} />}
            />
            <Route path="/brain" element={<Brain groups={brainGroups} onDelete={handleDeleteNote} onBack={goHome} />} />
            <Route path="/settings" element={<Settings userName={userName} onSave={handleSaveName} onDone={goHome} />} />
            <Route path="/about" element={<About onDone={goHome} />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </main>

      {/* "What did you learn?" pop-up (shown when teachTask is set) */}
      <TeachModal task={teachTask} onSave={handleSaveNote} onClose={closeTeach} />
    </div>
  )
}
