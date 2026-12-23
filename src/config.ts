import type { InputType } from './lib/types'

export const BRAND = { name: 'FraudGuard' }

export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '')
export const IS_DEMO = API_BASE_URL === ''

export const MAX_CLAIM_LENGTH = 5000

type MediaType = Exclude<InputType, 'link' | 'text'>

/** Provisional. Replace with the limits of the detection vendor the backend picks. */
export const UPLOAD_RULES: Record<MediaType, { label: string; mime: string[]; formats: string; maxMb: number }> = {
  image: { label: 'Images', mime: ['image/png', 'image/jpeg', 'image/webp'], formats: 'PNG, JPG, WebP', maxMb: 20 },
  video: { label: 'Videos', mime: ['video/mp4', 'video/webm', 'video/quicktime'], formats: 'MP4, WebM, MOV', maxMb: 100 },
  audio: {
    label: 'Audio',
    mime: ['audio/mpeg', 'audio/wav', 'audio/x-wav', 'audio/mp4', 'audio/x-m4a', 'audio/ogg'],
    formats: 'MP3, WAV, M4A, OGG',
    maxMb: 50,
  },
  pdf: { label: 'PDFs', mime: ['application/pdf'], formats: 'PDF', maxMb: 20 },
}
