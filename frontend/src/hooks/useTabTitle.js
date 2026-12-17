import { useEffect } from 'react'
import { formatTime } from './useFocusTimer'

// Shows the focus countdown in the browser tab, like "24:59 · Learn React",
// so you can see the time left while you're in another tab.
// `timer` comes from useFocusTimer (in App).
export default function useTabTitle({ task, secondsLeft, running, duration }) {
  let title = 'reverb' // no session: just the app's name (same as in index.html)
  // The time comes first, because narrow tabs cut off the end
  if (running) title = `${formatTime(secondsLeft)} · ${task.title}`
  else if (task && secondsLeft < duration) title = `Paused ${formatTime(secondsLeft)} · ${task.title}`

  // The tab is outside of React's part of the page, so we change it in an effect
  useEffect(() => {
    document.title = title
  }, [title])
}
