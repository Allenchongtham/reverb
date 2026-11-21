import DailyPanel from './components/DailyPanel'

// The top-level component. For now it only shows the Daily panel;
// the Learning panel and the mascot come in later steps.
export default function App() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="mb-8 text-center text-3xl font-extrabold">My To-Do</h1>
      <div className="mx-auto max-w-xl">
        <DailyPanel />
      </div>
    </main>
  )
}
