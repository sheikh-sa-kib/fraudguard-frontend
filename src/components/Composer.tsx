import { ArrowRight, Link2 } from 'lucide-react'
import { useId } from 'react'
import { useNavigate } from 'react-router'
import { MAX_CLAIM_LENGTH } from '../config'
import { formatNumber } from '../lib/format'
import { useDraft } from '../lib/draft'
import { linkError, parseLink, textError } from '../lib/input'
import { useSubmit } from '../lib/useSubmit'
import { Button } from './Button'
import { Dropzone } from './Dropzone'
import { FileReview } from './FileReview'
import { ModeTabs } from './ModeTabs'
import { SubmitFeedback } from './SubmitFeedback'
import { t } from '../lib/i18n'
import { useMessage } from '../lib/useLanguage'

/** Link, text and upload input. `compact` sends files to the full review page. */
export function Composer({ compact = false }: { compact?: boolean }) {
  const { draft, update } = useDraft()
  const navigate = useNavigate()
  const state = useSubmit()
  const id = useId()
  const [error, setError] = useMessage()
  const { mode } = draft

  const edit = (patch: Parameters<typeof update>[0]) => {
    update(patch)
    setError(null)
    if (state.errorMessage) state.reset()
  }

  const onSubmit = () => {
    const problem = mode === 'link' ? linkError(draft.link) : textError(draft.text)
    setError(problem)
    if (problem) return document.getElementById(`${id}-${mode}`)?.focus()
    if (mode === 'link') state.submit({ type: 'link', value: parseLink(draft.link)!, options: ['claim'] })
    else state.submit({ type: 'text', value: draft.text.trim(), options: ['claim'] })
  }

  const button = (
    <Button type="submit" busy={state.busy} className="min-h-12">
      {t('Check now')} {!state.busy && <ArrowRight size={18} aria-hidden />}
    </Button>
  )
  const describedBy = error ? `${id}-error` : undefined

  const errorText = error && (
    <p id={`${id}-error`} role="alert" className={`text-sm font-medium text-bad ${compact ? '' : 'mt-2'}`}>
      {error}
    </p>
  )
  const counter = (
    <p className={`text-sm tabular-nums ${draft.text.length > MAX_CLAIM_LENGTH ? 'font-semibold text-bad' : 'text-muted'}`}>
      {formatNumber(draft.text.length)} / {formatNumber(MAX_CLAIM_LENGTH)}
    </p>
  )

  const fields =
    mode === 'link' ? (
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Link2 size={20} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted" aria-hidden />
          <input
            id={`${id}-link`}
            type="url"
            inputMode="url"
            autoComplete="off"
            value={draft.link}
            onChange={(event) => edit({ link: event.target.value })}
            placeholder={t('Paste an article or social post link')}
            aria-invalid={!!error}
            aria-describedby={describedBy}
            className="field pl-11"
          />
        </div>
        {button}
      </div>
    ) : (
      <div className={compact ? 'flex flex-col gap-3 sm:flex-row sm:items-end' : ''}>
        <textarea
          id={`${id}-text`}
          rows={compact ? 2 : 7}
          dir="auto"
          value={draft.text}
          onChange={(event) => edit({ text: event.target.value })}
          placeholder={t('Paste a claim or message, in any language')}
          aria-invalid={!!error}
          aria-describedby={describedBy}
          className={`field block ${compact ? 'h-20! flex-1 resize-none max-sm:flex-none' : 'resize-y'}`}
        />
        {compact ? (
          button
        ) : (
          <div className="mt-3 flex items-center justify-between gap-4">
            {counter}
            {button}
          </div>
        )}
      </div>
    )

  // The compact panel keeps one height in every mode, so the card around it never resizes.
  const slot = compact ? 'flex min-h-48 flex-col sm:min-h-[6.75rem]' : ''

  return (
    <ModeTabs mode={mode} onChange={(next) => edit({ mode: next })}>
      {mode === 'upload' ? (
        draft.file && !compact ? (
          <FileReview file={draft.file} />
        ) : (
          <div className={slot}>
            <Dropzone
              compact={compact}
              onFile={(file) => {
                edit({ file, sampleId: undefined })
                if (compact) void navigate('/checks/new')
              }}
            />
          </div>
        )
      ) : (
        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault()
            onSubmit()
          }}
        >
          <div className={slot}>
            <label htmlFor={`${id}-${mode}`} className={compact ? 'sr-only' : 'mb-2 block font-semibold text-ink'}>
              {mode === 'link' ? t('Article or social post link') : t('Claim or message')}
            </label>
            {fields}
            {compact ? (
              <div className="mt-1.5">
                {errorText || (mode === 'text' ? counter : <p className="text-sm text-muted">{t('Use the full address of a public page.')}</p>)}
              </div>
            ) : (
              errorText
            )}
          </div>
          <SubmitFeedback state={state} />
        </form>
      )}
    </ModeTabs>
  )
}
