import { AnimatePresence, motion } from 'framer-motion'
import { Check, Plus, X } from 'lucide-react'
import { useState } from 'react'
import useRevealOnOpen from '../hooks/useRevealOnOpen'

// The checklist that opens under a task: its smaller steps, each with a
// checkbox and a remove button, plus a box to add another step.
// `onSubtask` has three functions from App: add(taskId, title),
// update(subtaskId, changes) and remove(subtaskId).
// `styles`: the panel's colors, so Daily looks amber and Learning violet.
export default function SubtaskList({ task, styles, onSubtask }) {
  const reveal = useRevealOnOpen()
  const [newStep, setNewStep] = useState('')

  function handleAdd(event) {
    event.preventDefault() // stop the form from reloading the page
    const title = newStep.trim()
    if (!title) return
    onSubtask.add(task.id, title)
    setNewStep('') // clear the box, ready for the next step
  }

  return (
    // Slides open (height from 0 to its natural size)
    <motion.div
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: 'auto', opacity: 1 }}
      exit={{ height: 0, opacity: 0 }}
      {...reveal} // scrolls the panel into view once it has opened
      className="overflow-hidden"
    >
      <div className="mt-2.5 border-t border-white/10 pt-2.5 light:border-black/10">
        <ul className="space-y-1">
          <AnimatePresence initial={false}>
            {task.subtasks.map((step) => (
              <motion.li
                key={step.id}
                layout
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, height: 0 }}
                className="group/step flex items-start gap-2.5 rounded-lg py-1 pl-1"
              >
                {/* Small square checkbox (the task's own checkbox is round) */}
                <button
                  onClick={() => onSubtask.update(step.id, { done: !step.done })}
                  aria-label={`Mark step "${step.title}" as ${step.done ? 'not done' : 'done'}`}
                  className={`mt-0.5 flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-[5px] border-2 transition-all ${
                    step.done ? styles.checkDone : styles.checkTodo
                  }`}
                >
                  {step.done && <Check className="size-2.5 stroke-[3.5]" />}
                </button>
                <span className="min-w-0 flex-1 text-xs font-semibold break-words">
                  <span className={`task-title ${step.done ? `is-done ${styles.titleDone}` : styles.title}`}>
                    {step.title}
                  </span>
                </span>
                <button
                  onClick={() => onSubtask.remove(step.id)}
                  title="Remove step"
                  aria-label={`Remove step "${step.title}"`}
                  className={`shrink-0 cursor-pointer rounded-md p-0.5 opacity-70 transition-opacity mouse:opacity-0 mouse:group-hover/step:opacity-100 mouse:focus-visible:opacity-100 ${styles.deleteButton}`}
                >
                  <X className="size-3" />
                </button>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>

        {/* Add a step */}
        <form onSubmit={handleAdd} className="mt-1.5 flex items-center gap-2 pl-1">
          <Plus className="size-3.5 shrink-0 opacity-60" />
          <input
            autoFocus={task.subtasks.length === 0} // jump straight in when the list is empty
            value={newStep}
            onChange={(event) => setNewStep(event.target.value)}
            maxLength={200}
            placeholder="Add a step..."
            aria-label={`Add a step to "${task.title}"`}
            className={`min-w-0 flex-1 rounded-lg border px-2.5 py-1 text-xs font-semibold outline-none ${styles.stepInput}`}
          />
        </form>
      </div>
    </motion.div>
  )
}
