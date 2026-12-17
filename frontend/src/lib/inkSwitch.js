import { flushSync } from 'react-dom'

// The ink splash when you switch between light and dark mode.
//
// It uses the browser's View Transitions: the browser takes a picture of the
// page, we switch the theme, and it lays the new page on top of the picture.
// We then cut the new page into the shape of an ink blot that starts at the
// button and grows until it covers the screen.

const DURATION = 900 // ms
const STEPS = 8 // how many shapes we draw; the browser fills in between them
const EDGE_POINTS = 44 // points around the big blot: more = more drips, but slower on phones
const DROPLETS = 14

const random = (min, max) => min + Math.random() * (max - min)

let splashing = false // true while a splash is running

// `button`: where the ink starts. `changeTheme`: the function that switches the theme.
export function inkSwitch(button, changeTheme) {
  const wantsLessMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  // Just switch, without ink, in older browsers, when animations are turned off
  // on this device, or during another splash (two at once can crash Chrome).
  if (!document.startViewTransition || wantsLessMotion || splashing) {
    changeTheme()
    return
  }

  const root = document.documentElement
  const box = button.getBoundingClientRect()
  const frames = inkFrames(box.left + box.width / 2, box.top + box.height / 2)

  splashing = true
  root.classList.add('ink-switching') // index.css: no slow color fades meanwhile
  // flushSync: React normally updates the page a moment later. Here it has to be
  // done right away, so the browser sees the new theme when it looks.
  const splash = document.startViewTransition(() => flushSync(changeTheme))

  splash.ready
    .then(() => {
      root.animate({ clipPath: frames }, { duration: DURATION, pseudoElement: '::view-transition-new(root)' })
    })
    .catch(() => {}) // the splash was skipped (e.g. hidden tab); the theme still changed

  splash.finished.finally(() => {
    splashing = false
    root.classList.remove('ink-switching')
  })
}

// The ink's shape at each step, as a list of clip-path values
function inkFrames(x, y) {
  // Distance from the button to the farthest corner: how far the ink must reach
  const reach = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))

  // How far each point on the edge sticks out (1 = a perfect circle).
  // Every other point sticks out and the ones between dip in, which makes drips.
  const bumps = Array.from({ length: EDGE_POINTS }, (_, i) =>
    i % 2 === 0 ? random(1, 1.22) : random(0.84, 0.96),
  )

  // Droplets land at random spots on the screen, ahead of the ink
  const droplets = Array.from({ length: DROPLETS }, () => {
    const dropX = random(0, window.innerWidth)
    const dropY = random(0, window.innerHeight)
    return {
      x: dropX,
      y: dropY,
      size: random(4, 20),
      landsAt: Math.hypot(dropX - x, dropY - y) * 0.6, // lands when the big blot has grown this much
      bumps: Array.from({ length: 6 }, () => random(0.95, 1.1)),
    }
  })

  return Array.from({ length: STEPS + 1 }, (_, step) => {
    const time = step / STEPS // 0 to 1
    // Starts slowly and speeds up. 1.35: big enough that even the dents pass the corners.
    const radius = reach * 1.35 * time ** 1.7
    const shapes = [blot(x, y, radius, bumps)]
    for (const drop of droplets) {
      const landed = Math.min(1, Math.max(0, (radius - drop.landsAt) / (reach * 0.1)))
      shapes.push(blot(drop.x, drop.y, drop.size * landed, drop.bumps))
    }
    return `path("${shapes.join(' ')}")`
  })
}

// A closed, bumpy circle written as an SVG path. Each point is the bend of a
// curve (Q) that ends halfway to the next point, which keeps the edge smooth.
function blot(centerX, centerY, radius, bumps) {
  const points = bumps.map((bump, i) => {
    const angle = (i / bumps.length) * Math.PI * 2
    return [centerX + Math.cos(angle) * radius * bump, centerY + Math.sin(angle) * radius * bump]
  })
  const halfway = (a, b) => `${((a[0] + b[0]) / 2).toFixed(1)} ${((a[1] + b[1]) / 2).toFixed(1)}`
  const curves = points.map((point, i) => {
    const next = points[(i + 1) % points.length]
    return `Q ${point[0].toFixed(1)} ${point[1].toFixed(1)} ${halfway(point, next)}`
  })
  return `M ${halfway(points.at(-1), points[0])} ${curves.join(' ')} Z`
}
