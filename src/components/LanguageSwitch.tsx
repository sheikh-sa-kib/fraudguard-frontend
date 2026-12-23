import { t } from '../lib/i18n'
import { useLanguage } from '../lib/useLanguage'

const CHOICES = [
  { id: 'en', name: 'English', short: 'EN' },
  { id: 'bn', name: 'বাংলা', short: 'বাং' },
] as const

/** `place` must be different for each toggle that can be on screen together. */
export function LanguageSwitch({ place, dark = false, short = false, upright = false, className = '' }: { place: string; dark?: boolean; short?: boolean; upright?: boolean; className?: string }) {
  const { chosen, change } = useLanguage()
  const second = chosen === 'bn'
  return (
    <div
      role="group"
      aria-label={t('Language')}
      style={{ viewTransitionName: `language-${place}`, viewTransitionClass: 'steady' }}
      className={`relative isolate grid shrink-0 rounded-control p-1 ${upright ? 'grid-rows-2' : 'grid-cols-2'} ${dark ? 'bg-black/45' : 'bg-tint-2/60'} ${className}`}
    >
      <span
        aria-hidden
        className={`absolute top-1 left-1 -z-10 rounded-[0.3125rem] bg-white transition-transform duration-450 ease-[cubic-bezier(0.65,0,0.35,1)] ${
          upright ? 'right-1 h-[calc(50%-0.25rem)]' : 'bottom-1 w-[calc(50%-0.25rem)]'
        } ${second ? (upright ? 'translate-y-full' : 'translate-x-full') : ''}`}
      />
      {CHOICES.map(({ id, name, short: letters }) => (
        <button
          key={id}
          type="button"
          lang={id}
          aria-label={name}
          aria-pressed={chosen === id}
          title={upright ? name : undefined}
          onClick={() => change(id)}
          className={`grid min-h-9 place-items-center pointer-coarse:min-h-11 rounded-[0.3125rem] text-sm font-semibold whitespace-nowrap transition-colors duration-450 ${upright ? '' : short ? 'min-w-12' : 'min-w-19'} ${
            chosen === id ? 'text-ink' : dark ? 'text-white/85 hover:text-white' : 'text-muted hover:text-ink'
          }`}
        >
          {short ? letters : name}
        </button>
      ))}
    </div>
  )
}
