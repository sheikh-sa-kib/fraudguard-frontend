import { Bookmark } from 'lucide-react'
import { motion } from 'motion/react'
import { useToggleSaved } from '../lib/queries'
import { t } from '../lib/i18n'

export function SaveButton({ reportId, saved, title, outlined = false }: { reportId: string; saved: boolean; title: string; outlined?: boolean }) {
  const toggle = useToggleSaved()
  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={t('Save “{title}”', { title })}
      title={saved ? t('Remove from Saved') : t('Save')}
      onClick={() => toggle(reportId, !saved)}
      className={`no-print relative z-10 grid size-11 shrink-0 place-items-center rounded-control transition-colors duration-150 hover:bg-tint hover:text-brand ${saved ? 'text-brand' : 'text-muted'} ${outlined ? 'border border-line' : ''}`}
    >
      <motion.span key={String(saved)} initial={{ scale: 0.75 }} animate={{ scale: 1 }} transition={{ duration: 0.18 }}>
        <Bookmark size={20} fill={saved ? 'currentColor' : 'none'} aria-hidden />
      </motion.span>
    </button>
  )
}
