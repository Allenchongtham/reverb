import { motion } from 'framer-motion'
import { BarChart3 } from 'lucide-react'

// "Your Progress" summary card: how many tasks are done across both panels.
export default function ProgressCard({ tasks }) {
  const total = tasks.length
  const done = tasks.filter((t) => t.done).length
  const percent = total === 0 ? 0 : Math.round((done / total) * 100)

  return (
    <div className="flex items-center justify-between gap-4 rounded-3xl border border-[#302859] bg-[#1D1836] px-5 py-4">
      <div className="flex shrink-0 items-center gap-3.5">
        <div className="flex size-10 items-center justify-center rounded-2xl bg-[#2B2352] text-[#A78BFA]">
          <BarChart3 className="size-5" />
        </div>
        <div>
          <h3 className="text-sm font-extrabold">Your Progress</h3>
          <p className="text-xs font-semibold text-[#9E95C7]">
            {done} / {total} tasks done
          </p>
        </div>
      </div>

      {/* Progress bar: Framer Motion animates the width whenever `percent` changes */}
      <div className="h-3 max-w-[190px] flex-1 overflow-hidden rounded-full bg-[#2A224D]/30">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${percent}%` }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className="h-full rounded-full bg-gradient-to-r from-[#7C5CFF] to-[#A78BFA]"
        />
      </div>

      <span className="text-sm font-black tabular-nums">{percent}%</span>
    </div>
  )
}
