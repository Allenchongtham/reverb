// Helpers for repeating tasks. Days are numbers like the backend uses:
// 0 = Monday, 1 = Tuesday ... 6 = Sunday.

export const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
export const EVERY_DAY = [0, 1, 2, 3, 4, 5, 6]
export const WEEKDAYS = [0, 1, 2, 3, 4]
export const WEEKENDS = [5, 6]

// True if two day lists contain the same days
export function sameDays(a, b) {
  return a.length === b.length && a.every((day) => b.includes(day))
}

// JavaScript counts Sunday as 0; turn that into our Monday = 0 numbering
function weekdayOf(date) {
  return (date.getDay() + 6) % 7
}

// Short text for the badge: "Every day", "Weekdays", "Every Mon", "Mon, Wed, Fri", "5 days a week"
export function repeatLabel(days) {
  if (sameDays(days, EVERY_DAY)) return 'Every day'
  if (sameDays(days, WEEKDAYS)) return 'Weekdays'
  if (sameDays(days, WEEKENDS)) return 'Weekends'
  if (days.length === 1) return `Every ${DAY_NAMES[days[0]]}`
  if (days.length >= 4) return `${days.length} days a week` // too long to list
  return days.map((day) => DAY_NAMES[day]).join(', ')
}

// The next repeat day after today, as text: "tomorrow" or "Wed"
export function nextRepeatLabel(days) {
  const date = new Date()
  for (let i = 1; i <= 7; i++) {
    date.setDate(date.getDate() + 1)
    if (days.includes(weekdayOf(date))) return i === 1 ? 'tomorrow' : DAY_NAMES[weekdayOf(date)]
  }
  return ''
}
