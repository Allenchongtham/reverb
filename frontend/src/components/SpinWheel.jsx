import { motion } from 'framer-motion'
import { Lightbulb, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

// Alternating amber colors for the wheel slices
const SLICE_COLORS = ['#F6B253', '#F9C97C', '#F39C38', '#F8BE6B', '#EDA345', '#FBD493']
const SPIN_SECONDS = 3

// A point on the edge of a circle with radius 1, `fraction` of the way around
// (0 = 3 o'clock, 0.25 = 6 o'clock, ...). Used to draw the slice shapes.
function pointOnCircle(fraction) {
  const angle = 2 * Math.PI * fraction
  return [Math.cos(angle), Math.sin(angle)]
}

// Label size depends on how many slices there are: few slices = big text,
// many slices = small text. (Sizes are in wheel units: the radius is 1.)
//   1-2 tasks: 0.14   3: 0.13   4: 0.12   5: 0.11   6: 0.10 ... 9+: 0.07
function labelSize(sliceCount) {
  const size = 0.16 - 0.01 * Math.max(sliceCount, 2)
  // Also never taller than the slice is wide (matters with lots of slices)
  const sliceWidth = 0.56 * Math.sin(Math.PI / Math.max(sliceCount, 2))
  return Math.max(MIN_FONT, Math.min(size, sliceWidth))
}

// The room for a label, between the Spin button and the edge (wheel units),
// and roughly how wide one letter is compared to the font size.
const LABEL_ROOM = 0.64
const LETTER_WIDTH = 0.58
const MIN_FONT = 0.07

// Fit one title on its slice:
// 1. use the wheel's size, but shrink this label if the title is too long for it
// 2. if it still doesn't fit at the smallest size, cut it short with "…"
function fitLabel(title, fontSize) {
  const fittingSize = LABEL_ROOM / (title.length * LETTER_WIDTH)
  const size = Math.max(MIN_FONT, Math.min(fontSize, fittingSize))
  const maxChars = Math.floor(LABEL_ROOM / (size * LETTER_WIDTH))
  const text = title.length > maxChars ? title.slice(0, maxChars - 1) + '…' : title
  return { text, size }
}

// Would a label be upside down where the wheel stops? `angle` is the label's
// place on the wheel, `rotation` is how far the wheel has turned. Text starts
// turning upside down once it points left: between 90° (straight down) and
// 270° (straight up). The 1° of slack keeps rounding from flipping a label that
// is exactly vertical, like the winner's under the pointer.
function isUpsideDown(angle, rotation) {
  const onScreen = (angle + rotation) % 360
  return onScreen > 91 && onScreen < 269
}

// The wheel of active daily tasks. Spinning picks one at random and
// calls onPick(task) when the wheel stops.
export default function SpinWheel({ tasks, pickedTask, onPick, onClose }) {
  const [rotation, setRotation] = useState(0) // total degrees turned so far
  const [isSpinning, setIsSpinning] = useState(false)
  const stopTimer = useRef(null)

  // Cancel the "wheel stopped" timer if the wheel is closed mid-spin
  useEffect(() => () => clearTimeout(stopTimer.current), [])

  const sliceAngle = 360 / Math.max(tasks.length, 1) // degrees per slice
  const fontSize = labelSize(tasks.length)

  function handleSpin() {
    if (isSpinning || tasks.length === 0) return
    setIsSpinning(true)

    // 1. Pick the winner first, at random.
    const index = Math.floor(Math.random() * tasks.length)
    const winner = tasks[index]

    // 2. Work out how far to turn so the winner ends under the pointer.
    //    Slices start at 3 o'clock (0°); the pointer is at 12 o'clock (270°).
    //    Turning the wheel by R degrees moves the slice's middle from `middle`
    //    to `middle + R`, so we need R = 270 - middle (plus whole turns).
    const middle = index * sliceAngle + sliceAngle / 2
    const alreadyTurned = rotation % 360
    const target = rotation - alreadyTurned + 5 * 360 + (270 - middle)
    setRotation(target)

    // 3. When the spin animation finishes, announce the winner.
    stopTimer.current = setTimeout(() => {
      setIsSpinning(false)
      onPick(winner)
    }, SPIN_SECONDS * 1000 + 100)
  }

  return (
    // Slides open/closed (height animates from 0 to "auto")
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      exit={{ opacity: 0, height: 0 }}
      className="mb-4 overflow-hidden"
    >
      <div className="relative rounded-2xl border border-wh-border bg-gradient-to-br from-wh-from to-wh-to p-4 shadow-inner">
        <button
          onClick={onClose}
          title="Close wheel"
          className="absolute top-2.5 right-2.5 cursor-pointer rounded-full p-1 text-wh-close transition-colors hover:bg-white/10 light:hover:bg-black/5"
        >
          <X className="size-4" />
        </button>

        {tasks.length === 0 ? (
          <div className="py-6 text-center text-wh-ink">
            <p className="text-sm font-extrabold">All daily tasks are done!</p>
            <p className="mt-0.5 text-xs opacity-75">Add a new daily task to spin again.</p>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            {/* The wheel */}
            <div className="relative size-40 shrink-0">
              {/* Pointer at the top */}
              <div className="absolute -top-2 left-1/2 z-20 -translate-x-1/2 drop-shadow">
                <div className="h-0 w-0 border-t-[13px] border-r-[8px] border-l-[8px] border-t-[#E07A16] border-r-transparent border-l-transparent" />
              </div>

              <motion.div
                animate={{ rotate: rotation }}
                // This easing curve starts fast and slows down gently, like a real wheel
                transition={{ duration: SPIN_SECONDS, ease: [0.16, 1, 0.3, 1] }}
                className="size-full overflow-hidden rounded-full border-4 border-[#F59E0B] bg-[#F6B253] shadow-md"
              >
                {/* viewBox "-1 -1 2 2" puts (0,0) in the center, radius 1 */}
                <svg viewBox="-1 -1 2 2" className="size-full">
                  {tasks.length === 1 ? (
                    <>
                      <circle cx="0" cy="0" r="1" fill={SLICE_COLORS[0]} />
                      <SliceLabel title={tasks[0].title} angle={270} rotation={rotation} fontSize={fontSize} />
                    </>
                  ) : (
                    tasks.map((task, i) => {
                      const [startX, startY] = pointOnCircle(i / tasks.length)
                      const [endX, endY] = pointOnCircle((i + 1) / tasks.length)
                      const largeArc = sliceAngle > 180 ? 1 : 0
                      // Slice = line to the edge, arc along the edge, line back to the center
                      const path = `M ${startX} ${startY} A 1 1 0 ${largeArc} 1 ${endX} ${endY} L 0 0`
                      return (
                        <g key={task.id}>
                          <path d={path} fill={SLICE_COLORS[i % SLICE_COLORS.length]} stroke="#FFF7ED" strokeWidth="0.02" />
                          <SliceLabel
                            title={task.title}
                            angle={(i + 0.5) * sliceAngle}
                            rotation={rotation}
                            fontSize={fontSize}
                          />
                        </g>
                      )
                    })
                  )}
                </svg>
              </motion.div>

              {/* Spin button in the middle */}
              <button
                onClick={handleSpin}
                disabled={isSpinning}
                className="absolute inset-0 m-auto flex size-12 cursor-pointer items-center justify-center rounded-full border-2 border-[#FDE68A] bg-[#1E1936] text-xs font-extrabold text-white shadow-lg transition-transform hover:bg-[#2C254D] active:scale-95 disabled:cursor-wait"
              >
                {isSpinning ? '...' : 'Spin'}
              </button>
            </div>

            {/* Result card */}
            <div className="w-full flex-1 rounded-2xl border border-wh-card-border bg-wh-card p-3.5 shadow-sm">
              <p className="mb-2 inline-flex items-center gap-1.5 text-xs font-extrabold text-wh-title">
                <Lightbulb className="size-3.5" /> Do this one!
              </p>
              {pickedTask && !isSpinning ? (
                <div className="rounded-xl border border-amber/60 bg-wh-picked p-2.5 text-xs font-extrabold text-wh-picked-ink sm:text-sm">
                  {pickedTask.title}
                </div>
              ) : (
                <p className="text-xs leading-relaxed font-semibold text-wh-card-ink">
                  {isSpinning ? 'Spinning…' : (
                    <>
                      Tap <span className="font-extrabold">Spin</span> in the center of the wheel to let reverb
                      pick your next daily task!
                    </>
                  )}
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </motion.div>
  )
}

// A task title written along the middle of its slice.
// x=0.62 is halfway between the Spin button (0.3) and the edge (0.95).
// `rotation` already holds the stopping point when a spin starts, so labels turn
// the right way up at the beginning, when the wheel is too fast to notice.
function SliceLabel({ title, angle, rotation, fontSize }) {
  const { text, size } = fitLabel(title, fontSize)
  // Turn the label half a circle around its own middle (0.62, 0)
  const flip = isUpsideDown(angle, rotation) ? 'rotate(180 0.62 0)' : ''
  return (
    <text
      x="0.62"
      y="0"
      fill="#5C3409"
      fontSize={size}
      fontWeight="800"
      textAnchor="middle"
      dominantBaseline="middle"
      transform={`rotate(${angle}) ${flip}`}
    >
      {text}
    </text>
  )
}
