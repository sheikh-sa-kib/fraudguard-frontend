import { formatDate } from '../lib/format'
import { written } from '../lib/i18n'
import type { Source } from '../lib/types'

/** Sources marked on a dark photo. With `shown`, they arrive one after another, slowly enough to notice each. */
export function SourcePins({ sources, shown = true, className = '' }: { sources: Source[]; shown?: boolean; className?: string }) {
  return (
    <ul className={`space-y-4 text-white ${className}`}>
      {sources.map((source, index) => (
        <li
          key={source.id}
          style={{ transitionDelay: shown ? `${250 + index * 850}ms` : undefined }}
          className={`flex items-start gap-4 transition-[opacity,translate] duration-600 ease-out ${shown ? '' : 'translate-y-5 opacity-0'}`}
        >
          <span
            style={{ animationDelay: `${index * 0.5}s` }}
            className="blink mt-1.5 size-2.5 shrink-0 rounded-full bg-leaf ring-5 ring-leaf/25"
            aria-hidden
          />
          <span className="leading-snug">
            <span className="block font-semibold" {...written(source.title)}>
              {source.title}
            </span>
            <span className="text-sm text-white/85">
              {source.publisher}
              {source.publishedAt && `, ${formatDate(source.publishedAt)}`}
            </span>
          </span>
        </li>
      ))}
    </ul>
  )
}
