import { motion } from 'motion/react'
import { t } from '../lib/i18n'

function Page({ transform, title }: { transform: string; title?: boolean }) {
  return (
    <g transform={transform}>
      <rect width="150" height="190" rx="5" fill="#fff" stroke="#D5DCDE" />
      {title ? (
        <text x="13" y="33" fontSize="25" fontWeight="700" fill="#111719" style={{ fontFamily: 'var(--font-sans)' }}>
          {t('News')}
        </text>
      ) : (
        <rect x="13" y="16" width="80" height="13" rx="2" fill="#BCC6C9" />
      )}
      <path d="M13 44h124" stroke="#111719" strokeOpacity=".35" />
      <rect x="13" y="55" width="58" height="44" rx="2" fill="#D5DCDE" />
      <path d="m13 95 17-20 12 12 9-9 20 17v2a2 2 0 0 1-2 2H15a2 2 0 0 1-2-2z" fill="#94A1A5" />
      <path d="M80 58h57M80 68h57M80 78h50M80 88h57M80 98h40M13 113h124M13 124h124M13 135h110M13 146h124M13 157h124M13 168h76" stroke="#D0D7D9" strokeWidth="3.500" />
    </g>
  )
}

/** Original artwork for the dashboard banner. */
export function NewsIllustration({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 360 260" className={className} aria-hidden>
      <Page transform="translate(16 74) rotate(-13)" />
      <Page transform="translate(196 38) rotate(12)" />
      <Page transform="translate(88 28) rotate(-5)" title />
      <motion.g initial={{ x: -26, y: 16, opacity: 0 }} animate={{ x: 0, y: 0, opacity: 1 }} transition={{ duration: 0.7, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}>
        <path d="m258 166 58 62" stroke="#111719" strokeWidth="21" strokeLinecap="round" />
        <path d="m262 165 56 60" stroke="#4A575B" strokeWidth="6" strokeLinecap="round" />
        <path d="m243 150 13 14" stroke="#87949A" strokeWidth="13" />
        <circle cx="200" cy="108" r="61" fill="#F3FBF7" fillOpacity=".93" stroke="#343E41" strokeWidth="9" />
        <circle cx="200" cy="108" r="61" fill="none" stroke="#E4E9EA" strokeWidth="3" />
        <g transform="translate(163 75) scale(1.55)">
          <path d="M3 21.500 12.500 17 21 27 16.500 37z" fill="#1f9d6b" />
          <path d="M16.500 37 21 27 35.500 6.500 46 3 23 35z" fill="#111719" />
        </g>
      </motion.g>
    </svg>
  )
}
