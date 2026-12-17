import { Trash2 } from 'lucide-react'
import { useState } from 'react'

// A trash button that asks "Delete?" first, so one stray click can't throw
// something away. Used for tasks, planned tasks and Brain notes.
// The row around it needs the "group" class: that's what shows it on hover.
// `label`: what it deletes, for screen readers, e.g. 'Delete "Buy milk"'.
// `onDelete`: called after you say Yes.
export default function DeleteButton({ label, onDelete }) {
  const [confirming, setConfirming] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [cancelled, setCancelled] = useState(false)

  async function handleYes() {
    setDeleting(true) // turns Yes off, so a double click can't delete twice
    await onDelete()
    // Normally the row is gone by now. If deleting failed, go back to the trash button.
    setDeleting(false)
    setConfirming(false)
  }

  function cancel() {
    setCancelled(true)
    setConfirming(false)
  }

  if (confirming) {
    return (
      <div
        role="group"
        aria-label={label}
        onKeyDown={(event) => {
          if (event.key === 'Escape') cancel()
        }}
        className="ml-auto flex shrink-0 items-center gap-1.5 text-[11px] font-extrabold"
      >
        <span className="text-muted">Delete?</span>
        <button
          onClick={handleYes}
          disabled={deleting}
          className="cursor-pointer rounded-full bg-red-500 px-2.5 py-1 text-white hover:bg-red-600 disabled:opacity-50"
        >
          Yes
        </button>
        {/* No is on the right, where the trash button was, so a double click is safe.
            autoFocus: keyboard users land here, and Esc works straight away. */}
        <button
          autoFocus
          onClick={cancel}
          className="cursor-pointer rounded-full bg-chip px-2.5 py-1 text-chip-ink hover:brightness-110"
        >
          No
        </button>
      </div>
    )
  }

  return (
    // With a mouse: shown on hover. Always visible on touch screens (no hover there)
    <button
      autoFocus={cancelled} // after "No", keyboard users are back where they were
      onClick={() => setConfirming(true)}
      title="Delete"
      aria-label={label}
      className="shrink-0 cursor-pointer rounded-lg p-1 text-red-400 opacity-70 transition-opacity hover:bg-red-500/20 mouse:opacity-0 mouse:group-hover:opacity-100 mouse:focus-visible:opacity-100 light:text-red-500"
    >
      <Trash2 className="size-3.5" />
    </button>
  )
}
