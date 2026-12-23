import { Link } from 'react-router'
import { formatDate } from '../lib/format'
import type { CheckSummary } from '../lib/types'
import { INPUT_TYPES } from './InputType'
import { VerdictBadge } from './Verdict'

export function PublicCard({ check }: { check: CheckSummary }) {
  const Icon = INPUT_TYPES[check.inputType].icon
  return (
    <article className="group relative">
      <div className="aspect-video overflow-hidden rounded-panel bg-lavender">
        {check.thumbnail ? (
          <img
            src={check.thumbnail}
            alt={check.thumbnailAlt ?? ''}
            className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex size-full items-center gap-4 p-7 text-violet">
            <Icon size={34} className="shrink-0" aria-hidden />
            <p className="line-clamp-3 text-lg leading-snug font-medium" aria-hidden>
              {check.title}
            </p>
          </div>
        )}
      </div>
      <div className="mt-3.5 flex items-center justify-between gap-3 text-sm text-muted">
        {check.verdict && <VerdictBadge verdict={check.verdict} plain />}
        <time dateTime={check.checkedAt}>{formatDate(check.checkedAt)}</time>
      </div>
      <h3 className="mt-1.5 text-xl">
        <Link to={`/explore/${check.reportId}`} className="underline-offset-4 after:absolute after:inset-0 group-hover:text-violet group-hover:underline">
          {check.title}
        </Link>
      </h3>
    </article>
  )
}

export function PublicGridSkeleton() {
  return (
    <div role="status" className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
      <span className="sr-only">Loading fact-checks</span>
      {[0, 1, 2].map((i) => (
        <div key={i}>
          <div className="skeleton aspect-video rounded-panel" />
          <div className="skeleton mt-4 h-5 w-24" />
          <div className="skeleton mt-2 h-6 w-4/5" />
        </div>
      ))}
    </div>
  )
}
