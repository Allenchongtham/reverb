// What the cat says when you open the app: "Good morning, Sam!"
// Without a name it's just "Good morning!".
export function getGreeting(name) {
  const hour = new Date().getHours() // 0-23, in your own timezone
  let greeting = 'Good evening' // evening and night
  if (hour >= 5 && hour < 12) greeting = 'Good morning'
  else if (hour >= 12 && hour < 17) greeting = 'Good afternoon'
  return name ? `${greeting}, ${name}!` : `${greeting}!`
}
