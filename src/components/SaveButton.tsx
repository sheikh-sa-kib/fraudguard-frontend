import { Bookmark } from 'lucide-react'
import { motion } from 'motion/react'
import { useToggleSaved } from '../lib/queries'

export function SaveButton({ reportId, saved, title, outlined = false }: { reportId: string; saved: boolean; title: string; outlined?: boolean }) {
  const toggle = useToggleSaved()
  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={`Save “${title}”`}
      title={saved ? 'Remove from Saved' : 'Save'}
      onClick={() => toggle(reportId, !saved)}
      className={`no-print relative z-10 grid size-11 shrink-0 place-items-center rounded-control transition-colors duration-150 hover:bg-lavender hover:text-violet ${saved ? 'text-violet' : 'text-muted'} ${outlined ? 'border border-line' : ''}`}
    >
      <motion.span key={String(saved)} initial={{ scale: 0.75 }} animate={{ scale: 1 }} transition={{ duration: 0.18 }}>
        <Bookmark size={20} fill={saved ? 'currentColor' : 'none'} aria-hidden />
      </motion.span>
    </button>
  )
}
