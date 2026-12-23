import type { ReactNode } from 'react'
import { ButtonLink } from '../components/Button'
import { Title } from '../components/PageHeader'
import { MEDIA_RESULTS, VERDICTS, VerdictBadge } from '../components/Verdict'
import { t } from '../lib/i18n'

const MEDIA_MEANING: [keyof typeof MEDIA_RESULTS, string][] = [
  ['signs_of_ai', 'Parts of the file look or sound machine-made.'],
  ['signs_of_editing', 'We found possible cuts, splices or altered areas.'],
  ['no_strong_signs', 'Nothing stood out. This is not proof that the file is authentic.'],
  ['inconclusive', 'The file is too short, too compressed or too unusual to say.'],
  ['failed', 'The media check broke. The claim may still have been checked.'],
  ['not_checked', 'This check wasn’t requested, or doesn’t apply to this type of file.'],
]

const FAQ: [string, string][] = [
  ['A check failed. Is the claim false?', 'No. A failed check means we couldn’t read the content or finish the research. Try again, or paste the text instead of the link.'],
  ['Why don’t you show a percentage?', 'Detection tools return scores, but a score isn’t the chance that something is fake. Results also get weaker on compressed or reposted files. We describe what was found and what wasn’t.'],
  ['What makes a good source?', 'We prefer the organization closest to the facts, such as an agency’s own page, followed by independent news coverage with a clear date.'],
  ['Can I check something in Bangla?', 'Yes. The whole site works in Bangla and English, and you can paste a claim in any language. Results depend on how many sources cover it in that language.'],
]

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="grid gap-x-12 gap-y-4 border-t border-line py-10 lg:grid-cols-[1fr_2fr]">
      <h2 id={id} className="text-2xl">
        {title}
      </h2>
      <div>{children}</div>
    </section>
  )
}

/** Shown at /how-it-works on the public site and at /help in the dashboard. */
export default function HowItWorks() {
  return (
    <div>
      <Title>{t('How it works')}</Title>
      <h1 className="max-w-3xl text-4xl md:text-5xl">{t('How we check, and where checking falls short')}</h1>
      <p className="mt-4 mb-12 max-w-prose text-lg">
        {t('We find the claim, compare it with published sources and show you each one. For photos, video and audio, we also look for signs that the file was generated or edited.')}
      </p>
      <Section id="verdicts" title={t('What the verdicts mean')}>
        <dl className="divide-y divide-line">
          {Object.entries(VERDICTS).map(([id, { meaning }]) => (
            <div key={id} className="grid items-center gap-2 py-3.5 first:pt-0 sm:grid-cols-[10rem_1fr]">
              <dt>
                <VerdictBadge verdict={id} />
              </dt>
              <dd>{t(meaning)}</dd>
            </div>
          ))}
        </dl>
      </Section>
      <Section id="media" title={t('What the media results mean')}>
        <p className="mb-5 max-w-prose">
          {t('The media result is separate from the verdict. A real video can carry a false caption, and a synthetic voice can repeat something true.')}
        </p>
        <dl className="divide-y divide-line">
          {MEDIA_MEANING.map(([id, meaning]) => (
            <div key={id} className="grid gap-x-4 py-3.5 sm:grid-cols-[15rem_1fr]">
              <dt className="font-semibold text-ink">{t(MEDIA_RESULTS[id])}</dt>
              <dd>{t(meaning)}</dd>
            </div>
          ))}
        </dl>
      </Section>
      <Section id="questions" title={t('Common questions')}>
        <dl className="space-y-6">
          {FAQ.map(([question, answer]) => (
            <div key={question}>
              <dt className="text-lg font-bold text-ink">{t(question)}</dt>
              <dd className="mt-1 max-w-prose">{t(answer)}</dd>
            </div>
          ))}
        </dl>
        <ButtonLink to="/checks/new" className="mt-8">
          {t('Start a check')}
        </ButtonLink>
      </Section>
    </div>
  )
}
