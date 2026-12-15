import { AnimatePresence } from 'framer-motion'
import { ArrowRight, Calendar, FerrisWheel, Plus } from 'lucide-react'
import { useState } from 'react'
import SpinWheel from './SpinWheel'
import TaskList from './TaskList'

// The warm plum "Daily" card (amber accents). The tasks themselves live in App
// (so the mascot and progress bar can see both panels); this panel just
// shows them and asks App to add/change/delete.
// `pickedTask` / `onPick`: the task the Spin Wheel chose (also stored in App,
// because the mascot announces it).
export default function DailyPanel({ tasks, pickedTask, onPick, onAdd, onChange, onDelete, onSubtask, onSnooze }) {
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
    <section className="rounded-[28px] border border-dp-border bg-gradient-to-b from-dp-from to-dp-to p-5 text-dp-ink shadow-[0_18px_40px_rgba(10,7,24,0.5)] sm:p-6 light:shadow-[0_12px_30px_rgba(140,90,30,0.12)]">
      {/* Header */}
      <div className="mb-5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <div className="flex size-11 items-center justify-center rounded-2xl border border-dp-icon-border bg-dp-icon text-dp-icon-ink">
            <Calendar className="size-5" />
          </div>
          <div>
            <h2 className="text-xl leading-tight font-extrabold">Daily</h2>
            <p className="text-xs font-semibold text-dp-muted">Get through your day!</p>
          </div>
        </div>

        {/* Opens/closes the wheel */}
        <button
          onClick={() => setShowWheel((open) => !open)}
          aria-expanded={showWheel}
          className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-[#EAB66C] bg-gradient-to-r from-[#F9D59B] to-[#F6B868] px-3.5 py-2 text-xs font-extrabold text-[#4A2B09] shadow-sm transition-all hover:brightness-105 active:scale-95"
        >
          <FerrisWheel className="size-3.5" />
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
        variant="daily"
        emptyLabel="daily tasks"
        onChange={onChange}
        onDelete={onDelete}
        onSubtask={onSubtask}
        onSnooze={onSnooze}
      />

      {/* Add-task pill input */}
      <form onSubmit={handleAdd} className="relative">
        <Plus className="absolute top-1/2 left-4 size-4 -translate-y-1/2 text-dp-faint" />
        <input
          value={newTitle}
          onChange={(event) => setNewTitle(event.target.value)}
          maxLength={200} // the most the backend accepts
          placeholder="Add a daily task..."
          className="w-full rounded-full border border-dp-input-border bg-dp-input py-3 pr-12 pl-10 text-sm font-bold text-dp-ink placeholder-dp-faint outline-none focus:border-amber"
        />
        <button
          type="submit"
          aria-label="Add daily task"
          className="absolute top-1/2 right-1.5 flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-amber text-on-amber transition-colors hover:bg-amber-hover"
        >
          <ArrowRight className="size-4" />
        </button>
      </form>
    </section>
  )
}
