import { useEffect, useRef, useState } from 'react'
import { loadText, saveText } from '../lib/storage'

// You can choose any whole number of minutes in this range
export const MIN_MINUTES = 1
export const MAX_MINUTES = 180
const DEFAULT_MINUTES = 25

// Turn any number into a valid length: a whole number between 1 and 180
export function clampMinutes(value) {
  const whole = Math.round(Number(value))
  if (Number.isNaN(whole)) return DEFAULT_MINUTES
  return Math.min(MAX_MINUTES, Math.max(MIN_MINUTES, whole))
}

// Turn 1500 seconds into "25:00"
export function formatTime(seconds) {
  const minutes = String(Math.floor(seconds / 60)).padStart(2, '0')
  const secs = String(seconds % 60).padStart(2, '0')
  return `${minutes}:${secs}`
}

// The length you picked last time (remembered in the browser), or 25
function savedMinutes() {
  return clampMinutes(loadText('focusMinutes', DEFAULT_MINUTES))
}

// A "custom hook": a function starting with "use" that bundles state and
// effects so a component can reuse them. This one runs the focus timer.
//
// `tasks`: the current task list, used to keep the focused task up to date.
// `onFinish(task)` is called when the time runs out.
export default function useFocusTimer(tasks, onFinish) {
  const [minutes, setMinutesState] = useState(savedMinutes) // chosen session length
  const duration = minutes * 60 // the same, in seconds
  const [startedTask, setStartedTask] = useState(null) // the task as it was when you pressed play
  const [secondsLeft, setSecondsLeft] = useState(duration)
  const [running, setRunning] = useState(false)

  // The learning task being focused on. `startedTask` is a copy from when the
  // session began, so if you rename the task, the copy keeps the old name. We look
  // up the current version by its id, and only use the copy if it's gone from the
  // list (for a moment, when you delete the task you're focusing on).
  const task = tasks.find((t) => t.id === startedTask?.id) ?? startedTask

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
      setSecondsLeft(duration)
      onFinishRef.current(task)
    }, 250)
    return () => clearInterval(id) // stop the interval when paused/finished
  }, [running, task, duration])

  // Change the session length (not allowed mid-run). This also resets the clock.
  function setMinutes(value) {
    if (running) return
    const next = clampMinutes(value)
    setMinutesState(next)
    setSecondsLeft(next * 60)
    saveText('focusMinutes', String(next))
  }

  // Start a fresh session on a task
  function start(newTask) {
    setStartedTask(newTask)
    endTime.current = Date.now() + duration * 1000
    setSecondsLeft(duration)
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
    setSecondsLeft(duration)
  }

  // Stop completely and forget the task (e.g. it was finished or deleted)
  function stop() {
    reset()
    setStartedTask(null)
  }

  return { task, secondsLeft, running, minutes, duration, setMinutes, start, pause, resume, reset, stop }
}
