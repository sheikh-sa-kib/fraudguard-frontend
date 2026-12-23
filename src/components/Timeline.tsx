import { Check, LoaderCircle, Minus, X } from 'lucide-react'
import { motion } from 'motion/react'
import type { Stage, StageState } from '../lib/types'
import { t } from '../lib/i18n'

const STATE_LABEL: Record<StageState, string> = {
  queued: 'Waiting',
  active: 'In progress',
  complete: 'Done',
  failed: 'Failed',
  cancelled: 'Not run',
}

const DOT: Record<StageState, string> = {
  queued: 'border-2 border-line bg-white',
  active: 'border-2 border-brand bg-white text-brand',
  complete: 'bg-brand text-white',
  failed: 'bg-bad text-white',
  cancelled: 'border-2 border-line bg-surface text-muted',
}

export function Timeline({ stages }: { stages: Stage[] }) {
  return (
    <ol>
      {stages.map(({ id, label, detail, state }, index) => (
        <li key={id} aria-current={state === 'active' ? 'step' : undefined} className="relative flex gap-4 pb-8 last:pb-0">
          {index < stages.length - 1 && (
            <span className="absolute top-9 bottom-0 left-[17px] w-0.5 bg-line" aria-hidden>
              <motion.span
                className="block h-full w-full origin-top bg-brand"
                initial={false}
                animate={{ scaleY: state === 'complete' ? 1 : 0 }}
                transition={{ duration: 0.3 }}
              />
            </span>
          )}
          <span className={`relative grid size-9 shrink-0 place-items-center rounded-full transition-colors duration-200 ${DOT[state]}`} aria-hidden>
            {state === 'complete' && (
              <motion.span initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
                <Check size={19} strokeWidth={2.75} />
              </motion.span>
            )}
            {state === 'active' && <LoaderCircle size={20} className="animate-spin" />}
            {state === 'failed' && <X size={19} strokeWidth={2.75} />}
            {state === 'cancelled' && <Minus size={18} />}
          </span>
          <div className="min-w-0 pt-1">
            <p className={`text-lg leading-snug font-semibold transition-colors duration-200 ${state === 'queued' || state === 'cancelled' ? 'text-muted' : 'text-ink'}`}>
              {label}
              <span className="sr-only">: {t(STATE_LABEL[state])}</span>
            </p>
            <p className="text-sm text-muted">{detail}</p>
          </div>
        </li>
      ))}
    </ol>
  )
}
