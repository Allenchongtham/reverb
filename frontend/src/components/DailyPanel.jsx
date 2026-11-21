import { AnimatePresence } from 'framer-motion'
import { ArrowRight, Calendar, Plus } from 'lucide-react'
import { useState } from 'react'
import SpinWheel from './SpinWheel'
import TaskList from './TaskList'

// The light lavender "Daily" card. The tasks themselves live in App
// (so the mascot and progress bar can see both panels); this panel just
// shows them and asks App to add/change/delete.
// `pickedTask` / `onPick`: the task the Spin Wheel chose (also stored in App,
// because the mascot announces it).
export default function DailyPanel({ tasks, pickedTask, onPick, onAdd, onChange, onDelete }) {
  const [newTitle, setNewTitle] = useState('')
  const [filter, setFilter] = useState('all')
  const [showWheel, setShowWheel] = useState(false)

  const activeTasks = tasks.filter((t) => !t.done) // only unfinished tasks go on the wheel

  async function handleAdd(event) {
    event.preventDefault() // stop the form from reloading the page
    const title = newTitle.trim()
    if (!title) return
    const ok = await onAdd({ title, panel: 'daily' })
    if (ok) setNewTitle('')
  }

  return (
    <section className="rounded-[28px] border border-white/70 bg-gradient-to-b from-[#EDE6FA] via-[#F4EFFC] to-[#FBF8FF] p-5 text-[#231D38] shadow-[0_18px_40px_rgba(12,9,28,0.35)] sm:p-6">
      {/* Header */}
      <div className="mb-5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <div className="flex size-11 items-center justify-center rounded-2xl border border-[#F6C88F] bg-[#FDE4C3] text-[#B45309] shadow-sm">
            <Calendar className="size-5" />
          </div>
          <div>
            <h2 className="text-xl leading-tight font-extrabold text-[#1E1936]">Daily</h2>
            <p className="text-xs font-semibold text-[#645B82]">Get through your day!</p>
          </div>
        </div>

        {/* Opens/closes the wheel */}
        <button
          onClick={() => setShowWheel((open) => !open)}
          aria-expanded={showWheel}
          className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-[#EAB66C] bg-gradient-to-r from-[#F9D59B] to-[#F6B868] px-3.5 py-2 text-xs font-extrabold text-[#4A2B09] shadow-sm transition-all hover:brightness-105 active:scale-95"
        >
          <span>🎡</span>
          <span>Spin Wheel</span>
          <span className={`opacity-70 transition-transform ${showWheel ? 'rotate-90' : ''}`}>›</span>
        </button>
      </div>

      {/* AnimatePresence lets the wheel play its closing animation before it's removed */}
      <AnimatePresence>
        {showWheel && (
          <SpinWheel tasks={activeTasks} pickedTask={pickedTask} onPick={onPick} onClose={() => setShowWheel(false)} />
        )}
      </AnimatePresence>

      <TaskList
        highlightId={pickedTask?.id}
        tasks={tasks}
        filter={filter}
        setFilter={setFilter}
        variant="light"
        emptyLabel="daily tasks"
        onChange={onChange}
        onDelete={onDelete}
      />

      {/* Add-task pill input */}
      <form onSubmit={handleAdd} className="relative">
        <Plus className="absolute top-1/2 left-4 size-4 -translate-y-1/2 text-[#7C729C]" />
        <input
          value={newTitle}
          onChange={(event) => setNewTitle(event.target.value)}
          placeholder="Add a daily task..."
          className="w-full rounded-full border border-[#DFD6F2] bg-white py-3 pr-12 pl-10 text-sm font-bold text-[#231D38] placeholder-[#8E84AD] shadow-sm outline-none focus:border-[#7C5CFF]"
        />
        <button
          type="submit"
          aria-label="Add daily task"
          className="absolute top-1/2 right-1.5 flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-[#1E1936] text-white transition-colors hover:bg-[#312957]"
        >
          <ArrowRight className="size-4" />
        </button>
      </form>
    </section>
  )
}
