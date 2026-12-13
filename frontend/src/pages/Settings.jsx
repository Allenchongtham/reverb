import { useState } from 'react'

// Settings page: change your display name.
// The name is passed in from App, which also saves it in the browser.
// The cat uses it to greet you.
export default function Settings({ userName, onSave, onDone }) {
  // Edit a copy, so the name only changes when you press Save
  const [draft, setDraft] = useState(userName)

  function handleSubmit(event) {
    event.preventDefault()
    onSave(draft.trim())
    onDone()
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 max-w-lg rounded-3xl border border-surface-border bg-surface p-6 light:shadow-sm">
      <h2 className="mb-1 text-xl font-extrabold">Preferences</h2>
      <p className="mb-5 text-xs opacity-70">Personalize your reverb workspace.</p>

      <label htmlFor="display-name" className="mb-2 block text-xs font-extrabold tracking-wider uppercase opacity-75">
        Display Name
      </label>
      <input
        id="display-name"
        value={draft}
        maxLength={30} // so it fits in the cat's speech bubble
        onChange={(event) => setDraft(event.target.value)}
        className="mb-5 w-full rounded-2xl border border-surface-border bg-sunken px-4 py-3 text-sm font-bold text-ink outline-none focus:border-violet"
      />

      <button
        type="submit"
        className="cursor-pointer rounded-2xl bg-violet px-5 py-2.5 text-xs font-extrabold text-white hover:bg-violet-hover"
      >
        Save &amp; Return
      </button>
    </form>
  )
}
