import { useRef } from 'react'
import { useNavigate } from 'react-router'
import { ApiError } from './contract'
import { useDraft } from './draft'
import { useStartCheck } from './queries'
import type { CheckRequest } from './types'
import { t } from './i18n'

/** One submission path for every input on the site. Ignores repeated clicks while a request is open. */
export function useSubmit() {
  const start = useStartCheck()
  const navigate = useNavigate()
  const { clear } = useDraft()
  const busy = useRef(false)

  const submit = (request: CheckRequest) => {
    if (busy.current) return
    busy.current = true
    start.mutate(request, {
      onSuccess: (job) => {
        clear()
        void navigate(`/checks/${job.id}`)
      },
      onSettled: () => {
        busy.current = false
      },
    })
  }

  const error = start.error
  return {
    submit,
    busy: start.isPending,
    demoOnly: error instanceof ApiError && error.kind === 'demo_only',
    errorMessage: error ? (error instanceof ApiError ? t(error.message) : t('Something went wrong. Try again.')) : null,
    reset: start.reset,
  }
}
