import { motion } from 'framer-motion'
import { Pause, Play, RotateCcw } from 'lucide-react'
import { FOCUS_SECONDS } from '../useFocusTimer'

const RADIUS = 50
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

// Turn 1500 seconds into "25:00"
function formatTime(seconds) {
  const minutes = String(Math.floor(seconds / 60)).padStart(2, '0')
  const secs = String(seconds % 60).padStart(2, '0')
  return `${minutes}:${secs}`
}

// The 25:00 ring timer + the "Teach the Mascot" picture, shown at the top of
// the Learning panel. `timer` comes from useFocusTimer (in App).
// `activeTasks`: unfinished learning tasks, so the big play button can start
// on the first one when you haven't picked a task with a row's ▶ yet.
export default function FocusTimer({ timer, activeTasks }) {
  const { task, secondsLeft, running } = timer
  const progress = (FOCUS_SECONDS - secondsLeft) / FOCUS_SECONDS // 0 → 1
  const canPlay = Boolean(task) || activeTasks.length > 0

  function handlePlayPause() {
    if (running) timer.pause()
    else if (task) timer.resume()
    else if (activeTasks.length > 0) timer.start(activeTasks[0])
  }

  return (
    <div className="mb-4 grid grid-cols-1 items-center gap-4 border-b border-[#2F2757] pb-4 sm:grid-cols-2">
      {/* Ring timer */}
      <div className="flex flex-col items-center">
        <div className="relative flex size-36 items-center justify-center">
          {/* Two circles: a dim track, and a violet one that fills up as time passes.
              The trick: a dashed outline whose single dash is as long as the whole
              circle; shifting it (dashoffset) shows more or less of it. */}
          <svg viewBox="0 0 120 120" className="size-full -rotate-90 drop-shadow-[0_0_12px_rgba(124,92,255,0.45)]">
            <circle cx="60" cy="60" r={RADIUS} fill="none" stroke="#2D2554" strokeWidth="7" />
            <circle
              cx="60"
              cy="60"
              r={RADIUS}
              fill="none"
              stroke="#8B5CF6"
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={CIRCUMFERENCE * (1 - progress)}
              className="transition-all duration-500"
            />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-extrabold tracking-tight tabular-nums">{formatTime(secondsLeft)}</span>
            <span className="mb-1.5 max-w-24 truncate text-[10px] font-semibold text-[#A69ED1]">
              {task ? task.topic || task.title : 'Focus Time'}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                onClick={handlePlayPause}
                disabled={!canPlay}
                title={running ? 'Pause' : task ? 'Resume' : 'Start focus'}
                className="flex size-7 cursor-pointer items-center justify-center rounded-full bg-white text-[#1E1936] shadow transition-transform hover:scale-105 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {running ? <Pause className="size-3.5 fill-current" /> : <Play className="ml-0.5 size-3.5 fill-current" />}
              </button>
              <button
                onClick={timer.reset}
                disabled={!task}
                title="Reset timer"
                className="flex size-6 cursor-pointer items-center justify-center rounded-full bg-[#2E2654] text-[#C4B5FD] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
              >
                <RotateCcw className="size-3" />
              </button>
            </div>
          </div>
        </div>
        <p className="mt-1 max-w-56 truncate text-center text-[11px] font-bold text-[#A78BFA]">
          {task
            ? `Focusing: ${task.title}`
            : activeTasks.length > 0
              ? 'Press ▶ to start, or ▶ on a task'
              : 'Add a learning task to focus'}
        </p>
      </div>

      {/* Decorative picture */}
      <div className="flex flex-col items-center sm:border-l sm:border-[#2F2757] sm:pl-4">
        <BrainOnBooks />
      </div>
    </div>
  )
}

// Glowing brain floating over two books (SVG from the UI design)
function BrainOnBooks() {
  return (
    <div className="flex flex-col items-center justify-center select-none">
      <span className="mb-1 text-[11px] font-extrabold tracking-wide text-[#C4B5FD]">Teach the Mascot</span>
      <svg viewBox="0 0 150 130" className="h-28 w-32 overflow-visible">
        <defs>
          <radialGradient id="brainGlow" cx="50%" cy="40%" r="50%">
            <stop offset="0%" stopColor="#A78BFA" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#7C5CFF" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="75" cy="48" r="46" fill="url(#brainGlow)" />
        <circle cx="32" cy="30" r="1.8" fill="#E9D5FF" />
        <circle cx="118" cy="26" r="2" fill="#C4B5FD" />
        <path d="M114 48 L115.5 44 L117 48 L121 49.5 L117 51 L115.5 55 L114 51 L110 49.5 Z" fill="#FBBF24" />

        {/* Brain (floats up and down) */}
        <motion.g animate={{ y: [0, -4, 0] }} transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}>
          <path
            d="M52 54 C42 54, 38 43, 45 36 C43 26, 54 19, 64 23 C69 17, 81 17, 86 23 C96 19, 107 26, 105 36 C112 43, 108 54, 98 54 C94 61, 82 61, 75 56 C68 61, 56 61, 52 54 Z"
            fill="#C4B5FD"
            stroke="#5B21B6"
            strokeWidth="2"
          />
          <path
            d="M75 22 L75 55 M56 35 Q64 38 62 45 M94 35 Q86 38 88 45 M52 46 Q58 47 60 52 M98 46 Q92 47 90 52"
            fill="none"
            stroke="#6D28D9"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </motion.g>

        {/* Bottom book */}
        <path d="M34 94 L98 94 L114 104 L48 104 Z" fill="#4C3D8F" stroke="#2E235C" strokeWidth="1.5" />
        <path d="M34 94 L48 104 L48 116 L34 106 Z" fill="#372B6B" stroke="#2E235C" strokeWidth="1.5" />
        <path d="M48 104 L114 104 L114 116 L48 116 Z" fill="#EDE9FE" stroke="#2E235C" strokeWidth="1.5" />
        {/* Top book */}
        <path d="M40 78 L96 78 L110 87 L52 87 Z" fill="#D97742" stroke="#3B234A" strokeWidth="1.5" />
        <path d="M40 78 L52 87 L52 97 L40 88 Z" fill="#B4532A" stroke="#3B234A" strokeWidth="1.5" />
        <path d="M52 87 L110 87 L110 97 L52 97 Z" fill="#FEF3C7" stroke="#3B234A" strokeWidth="1.5" />
      </svg>
    </div>
  )
}
