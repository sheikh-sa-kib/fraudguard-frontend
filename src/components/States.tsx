import { CloudOff, FileQuestion, Lock, SearchX, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { ApiError } from '../lib/contract'
import { Button, ButtonLink } from './Button'

export function EmptyState({ icon: Icon = SearchX, title, children, action }: { icon?: LucideIcon; title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-4 py-14 text-center">
      <span className="mb-4 grid size-14 place-items-center rounded-2xl bg-lavender text-violet">
        <Icon size={26} aria-hidden />
      </span>
      <h2 className="text-xl">{title}</h2>
      <p className="mt-2 mb-5 max-w-md">{children}</p>
      {action}
    </div>
  )
}

export function ErrorState({ error, onRetry, home = '/dashboard' }: { error: unknown; onRetry?: () => void; home?: string }) {
  const kind = error instanceof ApiError ? error.kind : 'unavailable'
  const back = (
    <ButtonLink to={home} variant="secondary">
      {home === '/dashboard' ? 'Go to dashboard' : 'See public fact-checks'}
    </ButtonLink>
  )
  if (kind === 'not_found')
    return (
      <EmptyState icon={FileQuestion} title="We couldn’t find that" action={back}>
        It may have been removed, or the link may be incomplete.
      </EmptyState>
    )
  if (kind === 'forbidden')
    return (
      <EmptyState icon={Lock} title="This report is private" action={back}>
        Only the person who ran this check can open it.
      </EmptyState>
    )
  return (
    <EmptyState
      icon={CloudOff}
      title={kind === 'network' ? 'You seem to be offline' : 'The service isn’t responding'}
      action={onRetry && <Button onClick={onRetry}>Try again</Button>}
    >
      {error instanceof ApiError ? error.message : 'Something went wrong on our side. Try again in a moment.'}
    </EmptyState>
  )
}
