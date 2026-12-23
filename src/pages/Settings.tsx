import { useQueryClient } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { Button } from '../components/Button'
import { LanguageSwitch } from '../components/LanguageSwitch'
import { PageHeader } from '../components/PageHeader'
import { useToast } from '../components/Toast'
import { IS_DEMO } from '../config'
import { resetDemo } from '../lib/demo/client'
import { useDraft } from '../lib/draft'
import { useSettings } from '../lib/settings'
import type { CheckOption } from '../lib/types'
import { t } from '../lib/i18n'

function Row({ title, detail, children }: { title: string; detail: string; children: ReactNode }) {
  return (
    <section className="grid items-start gap-4 border-t border-line py-7 md:grid-cols-2">
      <div>
        <h2 className="text-lg">{title}</h2>
        <p className="mt-1 min-h-[2lh] max-w-sm text-sm text-muted">{detail}</p>
      </div>
      <div className="space-y-2">{children}</div>
    </section>
  )
}

function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3 font-medium text-ink">
      <input type="checkbox" className="size-5" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      {t(label)}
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
    <div>
      <PageHeader title={t('Settings')} />
      <Row title={t('Language')} detail={t('Used for the whole site. You can check claims in any language.')}>
        <LanguageSwitch place="settings" className="w-fit" />
      </Row>
      <Row title={t('Default checks')} detail={t('What we look at when you upload a file. You can change it for each check.')}>
        {CHECKS.map(([id, label]) => (
          <Check
            key={id}
            label={label}
            checked={settings.defaultChecks.includes(id)}
            onChange={(checked) => {
              const next = checked ? [...settings.defaultChecks, id] : settings.defaultChecks.filter((item) => item !== id)
              if (!next.length) return toast({ message: t('Keep at least one check on.') })
              update({ defaultChecks: next })
              updateDraft({ options: next })
            }}
          />
        ))}
      </Row>
      <Row title={t('Motion')} detail={t('We already follow your device’s reduced motion setting. Turn this on to reduce it here only.')}>
        <Check label={t('Reduce motion')} checked={settings.reduceMotion} onChange={(reduceMotion) => update({ reduceMotion })} />
      </Row>
      {IS_DEMO && (
        <Row title={t('Demo data')} detail={t('Removes the samples you ran and restores the original list. No account is connected.')}>
          <Button
            variant="secondary"
            onClick={() => {
              resetDemo()
              void client.resetQueries()
              toast({ message: t('Demo data reset') })
            }}
          >
            {t('Reset demo data')}
          </Button>
        </Row>
      )}
    </div>
  )
}
