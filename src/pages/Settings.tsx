import { useQueryClient } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { Button } from '../components/Button'
import { PageHeader } from '../components/PageHeader'
import { useToast } from '../components/Toast'
import { IS_DEMO } from '../config'
import { resetDemo } from '../lib/demo/client'
import { useDraft } from '../lib/draft'
import { useSettings } from '../lib/settings'
import type { CheckOption } from '../lib/types'

function Row({ title, detail, children }: { title: string; detail: string; children: ReactNode }) {
  return (
    <section className="grid items-start gap-4 border-t border-line py-7 md:grid-cols-2">
      <div>
        <h2 className="text-lg">{title}</h2>
        <p className="mt-1 max-w-sm text-sm text-muted">{detail}</p>
      </div>
      <div className="space-y-2">{children}</div>
    </section>
  )
}

function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3 font-medium text-ink">
      <input type="checkbox" className="size-5" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      {label}
    </label>
  )
}

const CHECKS: [CheckOption, string][] = [
  ['claim', 'Claim accuracy'],
  ['media', 'Media authenticity'],
]

export default function Settings() {
  const { settings, update } = useSettings()
  const { update: updateDraft } = useDraft()
  const client = useQueryClient()
  const toast = useToast()

  return (
    <div className="max-w-4xl">
      <PageHeader title="Settings" />
      <Row title="Default checks" detail="What we look at when you upload a file. You can change it for each check.">
        {CHECKS.map(([id, label]) => (
          <Check
            key={id}
            label={label}
            checked={settings.defaultChecks.includes(id)}
            onChange={(checked) => {
              const next = checked ? [...settings.defaultChecks, id] : settings.defaultChecks.filter((item) => item !== id)
              if (!next.length) return toast({ message: 'Keep at least one check on.' })
              update({ defaultChecks: next })
              updateDraft({ options: next })
            }}
          />
        ))}
      </Row>
      <Row title="Motion" detail="We already follow your device’s reduced motion setting. Turn this on to reduce it here only.">
        <Check label="Reduce motion" checked={settings.reduceMotion} onChange={(reduceMotion) => update({ reduceMotion })} />
      </Row>
      {IS_DEMO && (
        <Row title="Demo data" detail="Removes the samples you ran and restores the original list. No account is connected.">
          <Button
            variant="secondary"
            onClick={() => {
              resetDemo()
              void client.resetQueries()
              toast({ message: 'Demo data reset' })
            }}
          >
            Reset demo data
          </Button>
        </Row>
      )}
    </div>
  )
}
