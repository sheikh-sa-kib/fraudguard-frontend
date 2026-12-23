import { ArrowRight } from 'lucide-react'
import { useState } from 'react'
import { Composer } from '../components/Composer'
import { INPUT_TYPES } from '../components/InputType'
import { PageHeader } from '../components/PageHeader'
import { useToast } from '../components/Toast'
import { IS_DEMO } from '../config'
import { localize } from '../lib/demo/bn'
import { SAMPLES, TRAM_CLAIM, type Sample } from '../lib/demo/fixtures'
import { useDraft } from '../lib/draft'
import { useSubmit } from '../lib/useSubmit'
import { t } from '../lib/i18n'

function DemoSamples() {
  const { update } = useDraft()
  const { submit, busy } = useSubmit()
  const toast = useToast()
  const [loading, setLoading] = useState(false)

  const run = async (sample: Sample) => {
    if (sample.id !== 'tram') return submit({ ...sample.input, type: sample.inputType, options: ['claim', 'media'], sampleId: sample.id })
    setLoading(true)
    try {
      const response = await fetch('/demo/tram-announcement.mp4')
      if (!response.ok) throw new Error(String(response.status))
      const file = new File([await response.blob()], 'tram-announcement.mp4', { type: 'video/mp4' })
      update({ mode: 'upload', file, context: localize(TRAM_CLAIM), options: ['claim', 'media'], sampleId: 'tram' })
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch {
      toast({ message: t('Couldn’t load the sample clip. Try again.') })
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="mt-16" aria-labelledby="samples">
      <h2 id="samples" className="text-2xl md:text-3xl">
        {t('Try a sample')}
      </h2>
      <p className="mt-1 max-w-prose">{t('Live checking isn’t connected yet. These fictional examples show the whole process.')}</p>
      <ul className="mt-5 grid gap-x-10 border-b border-ink/15 sm:grid-cols-2">
        {SAMPLES.map((sample) => {
          const Icon = INPUT_TYPES[sample.inputType].icon
          return (
            <li key={sample.id} className="border-t border-ink/15">
              <button
                type="button"
                disabled={busy || loading}
                onClick={() => void run(sample)}
                className="group flex min-h-14 w-full items-center gap-3 py-2 text-left font-semibold text-ink hover:text-brand disabled:opacity-60"
              >
                <Icon size={20} className="shrink-0 text-brand" aria-hidden />
                <span className="flex-1">{localize(sample.label)}</span>
                <ArrowRight size={18} className="text-brand transition-transform duration-200 ease-out group-hover:translate-x-1" aria-hidden />
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export default function NewCheck() {
  return (
    <>
      <PageHeader title={t('New check')} intro={t('Add a link, paste a claim or upload a file.')} />
      <Composer />
      {IS_DEMO && <DemoSamples />}
    </>
  )
}
