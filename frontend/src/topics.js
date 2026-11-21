// The study topics you can tag a learning task with, and each one's badge colors.
// To add a topic, add one line here; it shows up in the dropdown automatically.
export const TOPICS = {
  Git: 'bg-[#2C2550] text-[#B4A5FF] border-[#433878]',
  Python: 'bg-[#19352E] text-[#6EE7B7] border-[#285449]',
  Linux: 'bg-[#1B2F4A] text-[#7DD3FC] border-[#294870]',
  Flask: 'bg-[#3D2138] text-[#F9A8D4] border-[#5E3256]',
  React: 'bg-[#3B2B1A] text-[#FCD34D] border-[#5C4328]',
}

export const TOPIC_NAMES = Object.keys(TOPICS)

// Used if a task has a topic that isn't in the list above
export const DEFAULT_BADGE = 'bg-[#2C2550] text-[#B4A5FF] border-[#433878]'
