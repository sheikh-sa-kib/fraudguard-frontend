import { AudioLines, FileText, Image, Link2, MessageSquareText, Video, type LucideIcon } from 'lucide-react'
import type { InputType } from '../lib/types'
import { t } from '../lib/i18n'

export const INPUT_TYPES: Record<InputType, { label: string; icon: LucideIcon }> = {
  link: { label: 'Link', icon: Link2 },
  text: { label: 'Text', icon: MessageSquareText },
  image: { label: 'Image', icon: Image },
  video: { label: 'Video', icon: Video },
  audio: { label: 'Audio', icon: AudioLines },
  pdf: { label: 'PDF', icon: FileText },
}

export function TypeLabel({ type }: { type: InputType }) {
  const { label, icon: Icon } = INPUT_TYPES[type]
  return (
    <span className="flex items-center gap-2">
      <Icon size={18} aria-hidden />
      {t(label)}
    </span>
  )
}
