import { ArrowLeft } from 'lucide-react'
import { topicBadge } from '../topics'

// "2026-11-21T10:30:00Z" -> "Nov 21, 4:00 PM" (in your local time)
function formatDate(iso) {
  return new Date(iso).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

// The Brain page: every "what did you learn?" note, grouped by topic, newest first.
// `groups` comes from the API already grouped and sorted.
export default function Brain({ groups, onBack }) {
  const noteCount = groups.reduce((sum, group) => sum + group.notes.length, 0)

  return (
    <div className="mt-2 space-y-6">
      {/* Top bar */}
      <div className="flex items-center gap-3">
        <button
          onClick={onBack}
          className="inline-flex cursor-pointer items-center gap-2 rounded-2xl border border-[#342C5C] bg-[#1F1A38] px-4 py-2.5 text-xs font-extrabold text-white transition-all hover:bg-[#29224A] sm:text-sm"
        >
          <ArrowLeft className="size-4" /> Back
        </button>
        <div>
          <h2 className="flex items-center gap-2 text-2xl font-black tracking-tight">
            Your Brain <span className="text-xl">🧠</span>
          </h2>
          <p className="text-xs font-semibold text-[#A69ED1]">
            {noteCount} takeaway{noteCount === 1 ? '' : 's'} grouped by study topic
          </p>
        </div>
      </div>

      {groups.length === 0 ? (
        <div className="rounded-3xl border border-[#322A59] bg-[#1E1936] p-8 text-center">
          <p className="text-sm font-bold">No notes yet 🐈‍⬛</p>
          <p className="mt-1 text-xs text-[#A69ED1]">
            Finish a focus session or a learning task, then teach the cat what you learned.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {groups.map((group) => (
            <section key={group.topic} className="rounded-3xl border border-[#322A59] bg-[#1E1936] p-5 sm:p-6">
              <div className="mb-4 flex items-center justify-between gap-2">
                <h3 className={`truncate rounded-full border px-3 py-1 text-sm font-extrabold ${topicBadge(group.topic)}`}>
                  {group.topic}
                </h3>
                <span className="shrink-0 rounded-full bg-[#2A234D] px-2.5 py-0.5 text-xs font-extrabold text-[#C4B5FD]">
                  {group.notes.length} note{group.notes.length === 1 ? '' : 's'}
                </span>
              </div>

              <ul className="space-y-3">
                {group.notes.map((note) => (
                  <li key={note.id} className="rounded-2xl border border-[#2D2652] bg-[#141124]/85 p-3.5">
                    <p className="text-sm leading-relaxed font-medium break-words">{note.note}</p>
                    <span className="mt-2 block text-[11px] font-semibold opacity-50">{formatDate(note.created_at)}</span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  )
}
