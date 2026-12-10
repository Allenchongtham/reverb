// Badge colors for topic tags. Topics are free text, so instead of a fixed
// list we pick a color from this palette based on the topic's letters.
// The same topic name always gets the same color.
// Each entry has dark-mode colors, then "light:" versions for light mode.
const PALETTE = [
  // violet
  'bg-[#2C2550] text-[#B4A5FF] border-[#433878] light:bg-[#EDE9FE] light:text-[#5B21B6] light:border-[#DDD6FE]',
  // green
  'bg-[#19352E] text-[#6EE7B7] border-[#285449] light:bg-[#D1FAE5] light:text-[#065F46] light:border-[#A7F3D0]',
  // blue
  'bg-[#1B2F4A] text-[#7DD3FC] border-[#294870] light:bg-[#E0F2FE] light:text-[#075985] light:border-[#BAE6FD]',
  // pink
  'bg-[#3D2138] text-[#F9A8D4] border-[#5E3256] light:bg-[#FCE7F3] light:text-[#9D174D] light:border-[#FBCFE8]',
  // amber
  'bg-[#3B2B1A] text-[#FCD34D] border-[#5C4328] light:bg-[#FEF3C7] light:text-[#92400E] light:border-[#FDE68A]',
]

export function topicBadge(topic) {
  // Add up the character codes ("python" -> 112 + 121 + ...) and use the
  // remainder to pick a color. Lowercase first so "Git" and "git" match.
  let sum = 0
  for (const char of topic.toLowerCase()) sum += char.charCodeAt(0)
  return PALETTE[sum % PALETTE.length]
}
