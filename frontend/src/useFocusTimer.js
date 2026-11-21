import { useEffect, useRef, useState } from 'react'

export const FOCUS_SECONDS = 25 * 60 // 25 minutes

// A "custom hook": a function starting with "use" that bundles state and
// effects so a component can reuse them. This one runs the 25-minute timer.
//
// `onFinish(task)` is called when the time runs out.
export default function useFocusTimer(onFinish) {
  const [task, setTask] = useState(null) // the learning task being focused on
  const [secondsLeft, setSecondsLeft] = useState(FOCUS_SECONDS)
  const [running, setRunning] = useState(false)

  // When the timer should hit zero, as a timestamp. We work out the time left
  // from this instead of subtracting 1 every second, because browsers slow
  // down timers in background tabs, and counting ticks would drift.
  const endTime = useRef(0)

  // Keep the latest onFinish in a ref, so the interval below always calls the
  // current one without having to restart every time App re-renders.
  const onFinishRef = useRef(onFinish)
  useEffect(() => {
    onFinishRef.current = onFinish
  })

  // While running, update the time left 4 times a second
  useEffect(() => {
    if (!running) return
    const id = setInterval(() => {
      const left = Math.max(0, Math.round((endTime.current - Date.now()) / 1000))
      if (left > 0) {
        setSecondsLeft(left)
        return
      }
      // Time's up: stop, reset the clock, and tell the app
      clearInterval(id)
      setRunning(false)
      setSecondsLeft(FOCUS_SECONDS)
      onFinishRef.current(task)
    }, 250)
    return () => clearInterval(id) // stop the interval when paused/finished
  }, [running, task])

  // Start a fresh 25 minutes on a task
  function start(newTask) {
    setTask(newTask)
    endTime.current = Date.now() + FOCUS_SECONDS * 1000
    setSecondsLeft(FOCUS_SECONDS)
    setRunning(true)
  }

  function pause() {
    setRunning(false) // secondsLeft keeps the remaining time
  }

  function resume() {
    if (!task) return
    endTime.current = Date.now() + secondsLeft * 1000
    setRunning(true)
  }

  function reset() {
    setRunning(false)
    setSecondsLeft(FOCUS_SECONDS)
  }

  // Stop completely and forget the task (e.g. it was finished or deleted)
  function stop() {
    reset()
    setTask(null)
  }

  return { task, secondsLeft, running, start, pause, resume, reset, stop }
}
