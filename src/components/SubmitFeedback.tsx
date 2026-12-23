import { Info, TriangleAlert } from 'lucide-react'
import { motion } from 'motion/react'
import type { useSubmit } from '../lib/useSubmit'
import { Button } from './Button'
import { t } from '../lib/i18n'

/** Explains a failed start. In demo mode it offers a labeled sample and never a made-up verdict. */
export function SubmitFeedback({ state }: { state: ReturnType<typeof useSubmit> }) {
  if (!state.errorMessage) return null
  const Icon = state.demoOnly ? Info : TriangleAlert
  return (
    <motion.div
      role="alert"
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      className={`mt-3 flex flex-wrap items-center gap-x-4 gap-y-3 rounded-control border bg-white p-4 text-left text-sm text-body ${state.demoOnly ? 'border-mist' : 'border-bad'}`}
    >
      <Icon size={20} className={`shrink-0 ${state.demoOnly ? 'text-brand' : 'text-bad'}`} aria-hidden />
      <p className="min-w-52 flex-1">
        {state.errorMessage}
        {state.demoOnly && ` ${t('Nothing was sent. You can run a sample to see how a check works.')}`}
      </p>
      {state.demoOnly && (
        <Button
          variant="secondary"
          busy={state.busy}
          onClick={() => state.submit({ type: 'link', value: '', options: ['claim'], sampleId: 'eclipse' })}
        >
          {t('Run a sample')}
        </Button>
      )}
    </motion.div>
  )
}
