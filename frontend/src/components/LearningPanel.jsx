import { Box, Plus } from 'lucide-react'
import { useState } from 'react'
import FocusTimer from './FocusTimer'
import TaskList from './TaskList'

// The dark indigo "Learning" card. Same as Daily, plus a topic tag on each
// task and the 25-minute focus timer. `timer` comes from useFocusTimer in App.
export default function LearningPanel({ tasks, timer, onAdd, onChange, onDelete }) {
  const [newTitle, setNewTitle] = useState('')
  const [topic, setTopic] = useState('') // any text, e.g. "Python" (optional)
  const [filter, setFilter] = useState('all')

  async function handleAdd(event) {
    event.preventDefault()
    const title = newTitle.trim()
    if (!title) return
    const ok = await onAdd({ title, panel: 'learning', topic: topic.trim() })
    if (ok) setNewTitle('') // keep the topic, handy when adding several for one topic
  }

  return (
    <section className="relative z-10 rounded-[28px] border border-[#382F66] bg-gradient-to-b from-[#231D3F] to-[#1A1530] p-5 text-white shadow-[0_18px_40px_rgba(10,7,24,0.5)] sm:p-6">
      {/* Header */}
      <div className="mb-5 flex items-center gap-3">
        <div className="flex size-11 items-center justify-center rounded-2xl border border-[#514494] bg-[#342B61] text-[#C4B5FD]">
          <Box className="size-5" />
        </div>
        <div>
          <h2 className="text-xl leading-tight font-extrabold">Learning</h2>
          <p className="text-xs font-semibold text-[#A69ED1]">Learn. Practice. Level up!</p>
        </div>
      </div>

      <FocusTimer timer={timer} activeTasks={tasks.filter((t) => !t.done)} />

      <TaskList
        highlightId={timer.task?.id}
        onFocus={timer.start}
        tasks={tasks}
        filter={filter}
        setFilter={setFilter}
        variant="learning"
        emptyLabel="study tasks"
        onChange={onChange}
        onDelete={onDelete}
      />

      {/* Add-task input with a small topic text box */}
      <form
        onSubmit={handleAdd}
        className="flex items-center gap-2 rounded-full border border-[#352C61] bg-[#151126] py-1.5 pr-1.5 pl-4 focus-within:border-[#8B5CF6]"
      >
        <Plus className="size-4 shrink-0 text-[#8B82B8]" />
        <input
          value={newTitle}
          onChange={(event) => setNewTitle(event.target.value)}
          placeholder="Add a learning task..."
          className="min-w-0 flex-1 bg-transparent text-sm font-bold text-white placeholder-[#766DA6] outline-none"
        />
        <input
          value={topic}
          onChange={(event) => setTopic(event.target.value)}
          placeholder="Topic"
          aria-label="Topic"
          maxLength={50}
          className="w-20 shrink-0 rounded-full border border-[#3E3373] bg-[#261F47] px-3 py-1 text-xs font-extrabold text-[#C4B5FD] placeholder-[#7F74B8] outline-none focus:border-[#8B5CF6] sm:w-24"
        />
        <button
          type="submit"
          aria-label="Add learning task"
          className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#2E2654] text-white transition-colors hover:bg-violet"
        >
          <Plus className="size-4" />
        </button>
      </form>
    </section>
  )
}
