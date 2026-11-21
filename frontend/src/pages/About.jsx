// A short page describing the app.
export default function About({ onDone }) {
  return (
    <div className="mt-6 max-w-xl space-y-3 rounded-3xl border border-surface-border bg-surface p-6 sm:p-7 light:shadow-sm">
      <h2 className="text-xl font-extrabold">About reverb 🐈‍⬛🧣</h2>
      <p className="text-sm leading-relaxed opacity-85">
        <strong>reverb</strong> pairs everyday momentum with deep study sessions. Spin the amber
        wheel when decision fatigue hits, or start a 25-minute focus sprint and teach your scarfed
        black cat what you learned.
      </p>
      <button
        onClick={onDone}
        className="mt-2 cursor-pointer rounded-2xl bg-violet px-5 py-2.5 text-xs font-extrabold text-white hover:bg-violet-hover"
      >
        Back to Home
      </button>
    </div>
  )
}
