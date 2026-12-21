import { useEffect } from 'react'
import { formatTime } from './useFocusTimer'

// Shows the focus countdown in the browser tab, like "24:59 · Learn React",
// so you can see the time left while you're in another tab.
// `timer` comes from useFocusTimer (in App).
// `timeUpTask`: the task whose session just ended, while its "What did you
// learn?" pop-up is still open (otherwise null). The tab then says "Time's up!".
export default function useTabTitle({ task, secondsLeft, running, duration }, timeUpTask) {
  let title = 'reverb' // no session: just the app's name (same as in index.html)
  // The time comes first, because narrow tabs cut off the end
  if (timeUpTask) title = `Time's up! · ${timeUpTask.title}`
  else if (running) title = `${formatTime(secondsLeft)} · ${task.title}`
  else if (task && secondsLeft < duration) title = `Paused ${formatTime(secondsLeft)} · ${task.title}`

  // The tab is outside of React's part of the page, so we change it in an effect
  useEffect(() => {
    document.title = title
  }, [title])
}
