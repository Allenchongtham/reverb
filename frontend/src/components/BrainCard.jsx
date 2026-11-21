import { Brain } from 'lucide-react'

// "Your Brain" summary card: how many notes and topics, with a link to the Brain page.
export default function BrainCard({ groups, onOpen }) {
  const noteCount = groups.reduce((sum, group) => sum + group.notes.length, 0)
  const topicCount = groups.length

  return (
    <div className="flex items-center justify-between gap-4 rounded-3xl border border-surface-border bg-surface px-5 py-4 light:shadow-sm">
      <div className="flex items-center gap-3.5">
        <div className="flex size-10 items-center justify-center rounded-2xl bg-chip text-chip-ink">
          <Brain className="size-5" />
        </div>
        <div>
          <h3 className="text-sm font-extrabold">Your Brain</h3>
          <p className="text-xs font-semibold text-muted">
            {noteCount} note{noteCount === 1 ? '' : 's'} • {topicCount} topic{topicCount === 1 ? '' : 's'}
          </p>
        </div>
      </div>

      <button
        onClick={onOpen}
        className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-surface-border bg-chip px-4 py-2 text-xs font-extrabold text-chip-ink transition-colors hover:bg-violet hover:text-white"
      >
        View Notes <span>→</span>
      </button>
    </div>
  )
}
