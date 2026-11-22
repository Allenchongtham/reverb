import { useRef } from 'react'

// The task lists have a fixed height and scroll inside. When a panel opens
// under the last task (checklist, repeat or snooze), it could open out of
// sight. This hook scrolls the panel into view once its opening animation ends.
//
// Usage: const reveal = useRevealOnOpen()
//        <motion.div {...reveal} ...>
export default function useRevealOnOpen() {
  // A "ref" points at the real HTML element once React has drawn it
  const ref = useRef(null)

  // Framer Motion calls this after every animation, with the values it animated
  // to. Only scroll after opening (opacity 1), not after closing.
  function onAnimationComplete(definition) {
    if (definition.opacity === 1) ref.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }

  return { ref, onAnimationComplete }
}
