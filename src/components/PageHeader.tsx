import type { ReactNode } from 'react'
import { BRAND, IS_DEMO } from '../config'
import { t } from '../lib/i18n'

export const Title = ({ children }: { children: string }) => <title>{`${children} | ${BRAND.name}`}</title>

export function DemoTag({ className = '' }: { className?: string }) {
  if (!IS_DEMO) return null
  return (
    <span
      title={t('Everything here is fictional sample data. No live checking is connected.')}
      className={`inline-block shrink-0 text-sm font-medium text-muted ${className}`}
    >
      {t('Demo data')}
    </span>
  )
}

export function PageHeader({ title, intro, actions }: { title: string; intro?: string; actions?: ReactNode }) {
  return (
    <header className="mb-7 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
      <Title>{title}</Title>
      <div>
        <h1 className="text-4xl md:text-5xl">{title}</h1>
        {intro && <p className="mt-1.5">{intro}</p>}
      </div>
      <div className="flex items-center gap-3">
        {actions}
        <DemoTag />
      </div>
    </header>
  )
}
