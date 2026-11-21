import { useEffect, useState } from 'react'
import { createTask, deleteTask, getTasks, updateTask } from './api'
import DailyPanel from './components/DailyPanel'
import LearningPanel from './components/LearningPanel'
import Mascot from './components/Mascot'
import ProgressCard from './components/ProgressCard'
import Sidebar from './components/Sidebar'
import About from './pages/About'
import Settings from './pages/Settings'

// Read/write the display name in the browser's localStorage (a small
// key-value store that survives page reloads). try/catch because some
// browsers block it, e.g. in private mode; then we just use the default.
function loadName() {
  try {
    return localStorage.getItem('userName') || 'Allen'
  } catch {
    return 'Allen'
  }
}
function saveName(name) {
  try {
    localStorage.setItem('userName', name)
  } catch {
    // ignore: the name just won't be remembered after a reload
  }
}

export default function App() {
  // All tasks from both panels live here, in the top component, because
  // several parts need them: both panels, the progress card, and later the mascot.
  // This is called "lifting state up".
  const [tasks, setTasks] = useState([])
  const [ready, setReady] = useState(false) // true once tasks have loaded
  const [error, setError] = useState('')
  const [page, setPage] = useState('home') // 'home' | 'settings' | 'about'
  const [mobileTab, setMobileTab] = useState('daily') // which panel phones show
  const [userName, setUserName] = useState(loadName)
  const [pickedId, setPickedId] = useState(null) // the Spin Wheel's chosen task

  // Load every task once when the app starts
  useEffect(() => {
    getTasks()
      .then((loaded) => {
        setTasks(loaded)
        setReady(true)
      })
      .catch(() => setError("Couldn't reach the server. Is Flask running?"))
  }, [])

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
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleDelete(id) {
    try {
      await deleteTask(id)
      setTasks((prev) => prev.filter((t) => t.id !== id))
    } catch (err) {
      setError(err.message)
    }
  }

  function handleSaveName(name) {
    const finalName = name || 'Allen'
    setUserName(finalName)
    saveName(finalName)
  }

  // Look up the picked task from the current list. Once it's done or deleted
  // this becomes undefined, so the highlight and announcement go away by themselves.
  const pickedTask = tasks.find((t) => t.id === pickedId && !t.done)
  const announcement = pickedTask ? `Do this one! 👉 ${pickedTask.title}` : null

  const dailyTasks = tasks.filter((t) => t.panel === 'daily')
  const learningTasks = tasks.filter((t) => t.panel === 'learning')
  const countDone = (list) => list.filter((t) => t.done).length

  // Both panels get the same three handlers
  const handlers = { onAdd: handleAdd, onChange: handleChange, onDelete: handleDelete }

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <Sidebar page={page} setPage={setPage} />

      <main className="starfield-bg flex-1 overflow-y-auto px-4 py-6 sm:px-8 sm:py-8 lg:px-10">
        <div className="mx-auto max-w-5xl">
          {error && (
            <p className="mb-4 rounded-2xl border border-red-400/30 bg-red-500/10 px-4 py-2.5 text-sm font-semibold text-red-300">
              {error}
            </p>
          )}

          {page === 'settings' && (
            <Settings userName={userName} onSave={handleSaveName} onDone={() => setPage('home')} />
          )}

          {page === 'about' && <About onDone={() => setPage('home')} />}

          {page === 'home' && (
            <>
              {/* Phone-only tabs to switch panels (hidden on large screens) */}
              <div className="my-4 grid grid-cols-2 rounded-2xl border border-[#352D5C] bg-[#221C3D] p-1.5 lg:hidden">
                <button
                  onClick={() => setMobileTab('daily')}
                  className={`cursor-pointer rounded-xl py-2.5 text-xs font-extrabold transition-all ${
                    mobileTab === 'daily' ? 'bg-[#F5F0FF] text-[#231D38] shadow' : 'text-[#B2A9D9]'
                  }`}
                >
                  Daily ({countDone(dailyTasks)}/{dailyTasks.length})
                </button>
                <button
                  onClick={() => setMobileTab('learning')}
                  className={`cursor-pointer rounded-xl py-2.5 text-xs font-extrabold transition-all ${
                    mobileTab === 'learning' ? 'bg-violet text-white shadow' : 'text-[#B2A9D9]'
                  }`}
                >
                  Learning ({countDone(learningTasks)}/{learningTasks.length})
                </button>
              </div>

              {/* The cat sits on top of the panels and reacts to today's progress */}
              <Mascot tasks={tasks} ready={ready} announcement={announcement} />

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
                  <LearningPanel tasks={learningTasks} {...handlers} />
                </div>
              </div>

              {/* Summary cards (the "Your Brain" card joins this row in step 6) */}
              <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
                <ProgressCard tasks={tasks} />
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  )
}
