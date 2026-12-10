// Date helpers. Due dates travel to and from the backend as plain text like
// "2026-11-24" (year-month-day). Text in that shape also sorts and compares
// correctly as strings: "2026-11-24" < "2026-11-25".

// A Date -> "2026-11-24", using your local calendar (not UTC)
export function toISODate(date) {
  const month = String(date.getMonth() + 1).padStart(2, '0') // months count from 0
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

// "2026-11-24" -> a Date at local midnight. (new Date("2026-11-24") would
// read it as UTC midnight, which can land on the previous day in your timezone.)
export function parseISODate(text) {
  const [year, month, day] = text.split('-').map(Number)
  return new Date(year, month - 1, day)
}

export function todayISO() {
  return toISODate(new Date())
}

// True if a timestamp from the API (like "2026-11-21T10:30:00Z", in UTC) falls
// on today in local time. Used for "finished today" (e.g. by the cat's mood).
export function isToday(isoString) {
  return new Date(isoString).toDateString() === new Date().toDateString()
}

// Our weekday numbering, like the backend: 0 = Monday ... 6 = Sunday
export function weekdayOfISO(text) {
  return (parseISODate(text).getDay() + 6) % 7
}

// "2026-11-24" -> "Tue, 24 Nov" (in your language's style)
export function formatDay(text) {
  return parseISODate(text).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' })
}

// Friendly name for a day: "Today", "Tomorrow", "Yesterday" or "Tue, 24 Nov"
export function dayName(text) {
  const today = new Date()
  const tomorrow = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1)
  const yesterday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1)
  if (text === toISODate(today)) return 'Today'
  if (text === toISODate(tomorrow)) return 'Tomorrow'
  if (text === toISODate(yesterday)) return 'Yesterday'
  return formatDay(text)
}

// True for tasks planned for a day after today. These wait in the calendar
// and only show up in the lists when their day comes.
export function isFutureTask(task) {
  return Boolean(task.due_date) && task.due_date > todayISO()
}

// ---- For snoozing (moving a task to a later day) ----

// "2026-11-24" plus a number of days -> "2026-11-27"
export function addDays(text, days) {
  const date = parseISODate(text)
  date.setDate(date.getDate() + days)
  return toISODate(date)
}

// The coming Saturday. If today is already the weekend, next week's Saturday.
export function nextWeekend() {
  const today = todayISO()
  const weekday = weekdayOfISO(today) // Saturday = 5, Sunday = 6
  const daysToSaturday = (5 - weekday + 7) % 7 || 7 // never 0 (today)
  return addDays(today, daysToSaturday)
}

// Next Monday (always at least one day away)
export function nextMonday() {
  const today = todayISO()
  return addDays(today, 7 - weekdayOfISO(today))
}
