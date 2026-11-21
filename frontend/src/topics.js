// Badge colors for topic tags. Topics are free text, so instead of a fixed
// list we pick a color from this palette based on the topic's letters.
// The same topic name always gets the same color.
const PALETTE = [
  'bg-[#2C2550] text-[#B4A5FF] border-[#433878]', // violet
  'bg-[#19352E] text-[#6EE7B7] border-[#285449]', // green
  'bg-[#1B2F4A] text-[#7DD3FC] border-[#294870]', // blue
  'bg-[#3D2138] text-[#F9A8D4] border-[#5E3256]', // pink
  'bg-[#3B2B1A] text-[#FCD34D] border-[#5C4328]', // amber
]

export function topicBadge(topic) {
  // Add up the character codes ("python" -> 112 + 121 + ...) and use the
  // remainder to pick a color. Lowercase first so "Git" and "git" match.
  let sum = 0
  for (const char of topic.toLowerCase()) sum += char.charCodeAt(0)
  return PALETTE[sum % PALETTE.length]
}
