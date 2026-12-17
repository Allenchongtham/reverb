import { ArrowLeft, Brain as BrainIcon } from 'lucide-react'
import DeleteButton from '../components/DeleteButton'
import { topicBadge } from '../lib/topics'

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
// `onDelete(noteId)`: removes a note (App reloads the groups afterwards).
export default function Brain({ groups, onDelete, onBack }) {
  const noteCount = groups.reduce((sum, group) => sum + group.notes.length, 0)

  return (
    <div className="mt-2 space-y-6">
      {/* Top bar */}
      <div className="flex items-center gap-3">
        <button
          onClick={onBack}
          className="inline-flex cursor-pointer items-center gap-2 rounded-2xl border border-surface-border bg-surface px-4 py-2.5 text-xs font-extrabold text-ink transition-all hover:bg-chip sm:text-sm"
        >
          <ArrowLeft className="size-4" /> Back
        </button>
        {/* Same icon tile as the "Your Brain" card on the home page */}
        <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-chip text-chip-ink">
          <BrainIcon className="size-5" />
        </div>
        <div>
          <h2 className="text-2xl font-black tracking-tight">Your Brain</h2>
          <p className="text-xs font-semibold text-muted">
            {noteCount} takeaway{noteCount === 1 ? '' : 's'} grouped by study topic
          </p>
        </div>
      </div>

      {groups.length === 0 ? (
        <div className="rounded-3xl border border-surface-border bg-surface p-8 text-center light:shadow-sm">
          <BrainIcon className="mx-auto mb-3 size-8 text-chip-ink opacity-60" />
          <p className="text-sm font-bold">No notes yet</p>
          <p className="mt-1 text-xs text-muted">
            Finish a focus session or a learning task, then teach the cat what you learned.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {groups.map((group) => (
            <section key={group.topic} className="rounded-3xl border border-surface-border bg-surface p-5 sm:p-6 light:shadow-sm">
              <div className="mb-4 flex items-center justify-between gap-2">
                <h3 className={`truncate rounded-full border px-3 py-1 text-sm font-extrabold ${topicBadge(group.topic)}`}>
                  {group.topic}
                </h3>
                <span className="shrink-0 rounded-full bg-chip px-2.5 py-0.5 text-xs font-extrabold text-chip-ink">
                  {group.notes.length} note{group.notes.length === 1 ? '' : 's'}
                </span>
              </div>

              <ul className="space-y-3">
                {group.notes.map((note) => (
                  <NoteItem key={note.id} note={note} onDelete={onDelete} />
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  )
}

// One note card with a trash button (it asks before deleting)
function NoteItem({ note, onDelete }) {
  return (
    <li className="group rounded-2xl border border-surface-border bg-sunken p-3.5">
      <p className="text-sm leading-relaxed font-medium break-words">{note.note}</p>
      <div className="mt-2 flex min-h-7 items-center justify-between gap-2">
        <span className="text-[11px] font-semibold opacity-50">{formatDate(note.created_at)}</span>

        <DeleteButton label={`Delete note "${note.note}"`} onDelete={() => onDelete(note.id)} />
      </div>
    </li>
  )
}
