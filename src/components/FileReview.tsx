import { ArrowRight, Trash2 } from 'lucide-react'
import { motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { useDraft } from '../lib/draft'
import { formatBytes, formatDuration } from '../lib/format'
import { ACCEPT, fileError, mediaKind } from '../lib/input'
import type { CheckOption } from '../lib/types'
import { useSubmit } from '../lib/useSubmit'
import { Button } from './Button'
import { INPUT_TYPES } from './InputType'
import { MediaPreview } from './MediaPreview'
import { SubmitFeedback } from './SubmitFeedback'

const OPTIONS: { id: CheckOption; label: string; detail: string }[] = [
  { id: 'claim', label: 'Claim accuracy', detail: 'Compare what it says with published sources.' },
  { id: 'media', label: 'Media authenticity', detail: 'Look for edits or signs of AI generation.' },
]

function useObjectUrl(file: File) {
  const [url, setUrl] = useState<string>()
  useEffect(() => {
    const next = URL.createObjectURL(file)
    setUrl(next)
    return () => URL.revokeObjectURL(next)
  }, [file])
  return url
}

export function FileReview({ file }: { file: File }) {
  const { draft, update } = useDraft()
  const state = useSubmit()
  const url = useObjectUrl(file)
  const picker = useRef<HTMLInputElement>(null)
  const [duration, setDuration] = useState<number>()
  const [damaged, setDamaged] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const kind = mediaKind(file)!

  const available = OPTIONS.filter((option) => option.id === 'claim' || kind !== 'pdf')
  const chosen = available.map((option) => option.id).filter((id) => draft.options.includes(id))
  const nothingChosen = chosen.length === 0

  const replace = (next?: File) => {
    if (!next) return
    const problem = fileError(next)
    setError(problem)
    if (problem) return
    setDuration(undefined)
    setDamaged(false)
    state.reset()
    update({ file: next, sampleId: undefined })
  }

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        if (nothingChosen || damaged) return
        state.submit({ type: kind, value: file.name, file, context: draft.context.trim() || undefined, options: chosen, sampleId: draft.sampleId })
      }}
      className="grid gap-8 lg:grid-cols-[56fr_44fr]"
    >
      <section aria-labelledby="your-file" className="min-w-0">
        <h2 id="your-file" className="mb-3 text-xl">
          Your {INPUT_TYPES[kind].label === 'PDF' ? 'PDF' : INPUT_TYPES[kind].label.toLowerCase()}
        </h2>
        <motion.div initial={{ opacity: 0, scale: 0.985 }} animate={{ opacity: 1, scale: 1 }}>
          {url ? (
            <MediaPreview
              asset={{ kind, src: url, alt: `Preview of ${file.name}`, filename: file.name }}
              onDuration={setDuration}
              onError={() => kind === 'image' && setDamaged(true)}
            />
          ) : (
            <div className="skeleton aspect-video rounded-panel" />
          )}
        </motion.div>
        <div className="mt-3 flex flex-wrap items-center gap-x-1">
          <div className="min-w-36 flex-1">
            <p className="font-semibold break-all text-ink">{file.name}</p>
            <p className="text-sm text-muted tabular-nums">
              {formatBytes(file.size)}
              {duration !== undefined && Number.isFinite(duration) && `, ${formatDuration(duration)}`}
            </p>
          </div>
          <Button variant="ghost" onClick={() => picker.current?.click()}>
            Replace file
          </Button>
          <button
            type="button"
            aria-label={`Remove ${file.name}`}
            onClick={() => update({ file: null, sampleId: undefined, context: '' })}
            className="grid size-11 place-items-center rounded-control text-body transition-colors hover:bg-bad-bg hover:text-bad"
          >
            <Trash2 size={20} aria-hidden />
          </button>
          <input
            ref={picker}
            type="file"
            accept={ACCEPT}
            className="sr-only"
            tabIndex={-1}
            aria-label="Choose a replacement file"
            onChange={(event) => {
              replace(event.target.files?.[0])
              event.target.value = ''
            }}
          />
        </div>
        {(error || damaged) && (
          <p role="alert" className="mt-2 text-sm font-medium text-bad">
            {error ?? 'This image can’t be opened. It may be damaged. Replace it to continue.'}
          </p>
        )}
      </section>

      <div className="min-w-0 self-start rounded-panel border border-line p-5 sm:p-6">
        <fieldset aria-describedby={nothingChosen ? 'options-error' : undefined}>
          <legend className="mb-3 text-xl font-bold tracking-tight text-ink">What should we check?</legend>
          {available.map((option) => (
            <label key={option.id} className="-mx-2 flex cursor-pointer gap-3 rounded-control p-2 transition-colors hover:bg-surface">
              <input
                type="checkbox"
                checked={chosen.includes(option.id)}
                onChange={(event) =>
                  update({ options: event.target.checked ? [...draft.options, option.id] : draft.options.filter((id) => id !== option.id) })
                }
                className="mt-0.5 size-5 shrink-0"
              />
              <span>
                <span className="block font-semibold text-ink">{option.label}</span>
                <span className="block text-sm text-muted">{option.detail}</span>
              </span>
            </label>
          ))}
          {nothingChosen && (
            <p id="options-error" role="alert" className="mt-1 text-sm font-medium text-bad">
              Choose at least one check.
            </p>
          )}
        </fieldset>
        <div className="mt-5 border-t border-line pt-5">
          <label htmlFor="context" className="font-semibold text-ink">
            Claim or context <span className="font-normal text-muted">(optional)</span>
          </label>
          <textarea
            id="context"
            rows={3}
            dir="auto"
            value={draft.context}
            onChange={(event) => update({ context: event.target.value })}
            placeholder="What does it claim, and where did you see it?"
            className="field mt-2 block resize-y"
          />
        </div>
        <p className="mt-4 text-sm text-muted">Your file and this note are sent only when you start the check.</p>
        <Button type="submit" busy={state.busy} disabled={nothingChosen || damaged} className="mt-4 w-full">
          Start verification {!state.busy && <ArrowRight size={18} aria-hidden />}
        </Button>
        <SubmitFeedback state={state} />
      </div>
    </form>
  )
}
