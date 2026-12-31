import { AnimatePresence, motion } from 'framer-motion'
import { Brain, Send, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

// The "What did you learn?" pop-up. Shown when `task` is set; hidden when null.
// AnimatePresence lets it fade out nicely when it closes.
export default function TeachModal({ task, onSave, onClose }) {
  return (
    <AnimatePresence>
      {task && (
        // `key` gives each task a fresh form, so the text box starts empty every time
        <TeachForm key={task.id} task={task} onSave={onSave} onClose={onClose} />
      )}
    </AnimatePresence>
  )
}

function TeachForm({ task, onSave, onClose }) {
  const [note, setNote] = useState('')
  const [saving, setSaving] = useState(false)
  const [confirming, setConfirming] = useState(false) // true while asking "Discard this note?"
  const inputRef = useRef(null) // the text box, so "Keep writing" can put the cursor back in it
  const keepRef = useRef(null) // the "Keep writing" button

  // When the question appears, move the keyboard focus to "Keep writing", the
  // safe answer. Otherwise the cursor stays in the text box, where Enter saves.
  useEffect(() => {
    if (confirming) keepRef.current?.focus()
  }, [confirming])

  // Every way of closing (Esc, Skip, the X, clicking outside) comes through here.
  // An empty box closes straight away. If something is typed, ask first, so a
  // stray key or click doesn't throw the note away.
  function requestClose() {
    if (note.trim()) setConfirming(true)
    else onClose()
  }

  function keepWriting() {
    setConfirming(false)
    inputRef.current?.focus() // put the cursor back in the text box
  }

  // Enter on "Keep writing": answer it ourselves and cancel the key's normal
  // action (preventDefault). Otherwise, once the cursor is back in the text box,
  // the rest of that same Enter press would land there and save the note.
  function handleKeepKey(event) {
    if (event.key !== 'Enter') return
    event.preventDefault()
    keepWriting()
  }

  // Esc closes the pop-up, like Skip. While the question is showing, Esc
  // answers "Keep writing" instead, so pressing Esc twice never loses the note.
  // We listen on the whole page, so it works wherever the keyboard focus is.
  // The cleanup stops listening once it closes (or before the next update).
  useEffect(() => {
    function handleKey(event) {
      if (event.key !== 'Escape') return
      if (confirming) keepWriting()
      else requestClose()
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  })

  async function handleSubmit(event) {
    event.preventDefault()
    if (!note.trim() || saving) return
    setSaving(true)
    await onSave(task, note.trim()) // App closes the pop-up when it's saved
    setSaving(false)
  }

  return (
    // Dark see-through backdrop; clicking it (outside the box) closes the pop-up
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={requestClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
    >
      <motion.div
        initial={{ scale: 0.93, opacity: 0, y: 14 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.93, opacity: 0, y: 14 }}
        onClick={(event) => event.stopPropagation()} // clicks inside the box don't close it
        role="dialog"
        aria-modal="true"
        aria-labelledby="teach-title"
        className="w-full max-w-md rounded-3xl border border-surface-border bg-surface p-6 text-ink shadow-2xl sm:p-7"
      >
        <div className="mb-3 flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold tracking-wider text-violet uppercase">
            <Brain className="size-4" /> Teach the Mascot
          </span>
          <button onClick={requestClose} title="Close (Esc)" aria-label="Close" className="cursor-pointer rounded-full p-1.5 text-muted hover:bg-white/10 light:hover:bg-black/5">
            <X className="size-4" />
          </button>
        </div>

        <h3 id="teach-title" className="text-xl font-extrabold">
          What did you learn?
        </h3>
        <p className="mt-1 mb-4 text-xs text-muted">
          Jot down one line from <span className="font-bold text-ink">"{task.title}"</span> for your{' '}
          <span className="font-bold text-violet">{task.topic || 'General'}</span> Brain shelf.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            ref={inputRef}
            autoFocus
            value={note}
            onChange={(event) => setNote(event.target.value)}
            maxLength={300}
            placeholder="e.g. Decorators wrap a function to add behavior"
            className="w-full rounded-2xl border border-surface-border bg-sunken px-4 py-3.5 text-sm font-medium text-ink placeholder-faint outline-none focus:border-violet"
          />
          {confirming ? (
            // The question replaces the buttons until it's answered.
            // The two rows have different `key`s so React swaps the whole row. Without
            // them, React would reuse the "Keep writing" button as "Save Note" (a submit
            // button) while the click is still running, and the click would save the note.
            <div key="question" role="group" aria-label="Discard this note?" className="flex flex-wrap items-center justify-end gap-2.5">
              <span className="mr-auto text-xs font-bold text-ink">Discard this note?</span>
              <button
                ref={keepRef}
                type="button"
                onClick={keepWriting}
                onKeyDown={handleKeepKey}
                className="cursor-pointer rounded-xl px-4 py-2.5 text-xs font-bold text-muted hover:bg-white/5 light:hover:bg-black/5"
              >
                Keep writing
              </button>
              <button
                type="button"
                onClick={onClose}
                className="cursor-pointer rounded-xl bg-red-500 px-4 py-2.5 text-xs font-extrabold text-white hover:bg-red-600"
              >
                Discard
              </button>
            </div>
          ) : (
            <div key="buttons" className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={requestClose}
                className="cursor-pointer rounded-xl px-4 py-2.5 text-xs font-bold text-muted hover:bg-white/5 light:hover:bg-black/5"
              >
                Skip
              </button>
              <button
                type="submit"
                disabled={!note.trim() || saving}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-violet px-5 py-2.5 text-xs font-extrabold text-white shadow-lg shadow-violet/30 transition-all hover:bg-violet-hover disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Send className="size-3.5" /> Save Note
              </button>
            </div>
          )}
        </form>
      </motion.div>
    </motion.div>
  )
}
