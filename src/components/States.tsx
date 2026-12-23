import { CloudOff, FileQuestion, Lock, SearchX, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { ApiError } from '../lib/contract'
import { Button, ButtonLink } from './Button'
import { t } from '../lib/i18n'

export function EmptyState({ icon: Icon = SearchX, title, children, action }: { icon?: LucideIcon; title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-4 py-14 text-center">
      <span className="mb-4 text-brand">
        <Icon size={40} strokeWidth={1.5} aria-hidden />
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
      {home === '/dashboard' ? t('Go to dashboard') : t('See public fact-checks')}
    </ButtonLink>
  )
  if (kind === 'not_found')
    return (
      <EmptyState icon={FileQuestion} title={t('We couldn’t find that')} action={back}>
        {t('It may have been removed, or the link may be incomplete.')}
      </EmptyState>
    )
  if (kind === 'forbidden')
    return (
      <EmptyState icon={Lock} title={t('This report is private')} action={back}>
        {t('Only the person who ran this check can open it.')}
      </EmptyState>
    )
  return (
    <EmptyState
      icon={CloudOff}
      title={kind === 'network' ? t('You seem to be offline') : t('The service isn’t responding')}
      action={onRetry && <Button onClick={onRetry}>{t('Try again')}</Button>}
    >
      {error instanceof ApiError ? t(error.message) : t('Something went wrong on our side. Try again in a moment.')}
    </EmptyState>
  )
}
