import { FileText, ImageOff } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import type { MediaAsset } from '../lib/types'

const FRAME = 'aspect-video w-full rounded-panel bg-aubergine object-contain'

function Fallback({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <div className="grid aspect-video w-full place-items-center rounded-panel bg-lavender p-6 text-center text-violet">
      <div className="flex max-w-full flex-col items-center gap-3">
        {icon}
        <p className="max-w-full font-semibold break-words">{children}</p>
      </div>
    </div>
  )
}

const BARS = Array.from({ length: 44 }, (_, i) => 14 + Math.abs(Math.sin(i * 0.7) * Math.cos(i * 0.23)) * 72)

export function Waveform({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 176 100" preserveAspectRatio="none" className={className} aria-hidden>
      {BARS.map((height, i) => (
        <rect key={i} x={i * 4 + 1} y={50 - height / 2} width="2" height={height} rx="1" fill="#A974F5" />
      ))}
    </svg>
  )
}

export function MediaPreview({
  asset,
  onError,
  onDuration,
}: {
  asset: MediaAsset
  onError?: () => void
  onDuration?: (seconds: number) => void
}) {
  const [failedSrc, setFailedSrc] = useState<string>()
  const { kind, src, poster, alt, filename } = asset
  const fail = () => {
    setFailedSrc(src)
    onError?.()
  }

  if (kind === 'pdf') return <Fallback icon={<FileText size={44} aria-hidden />}>{filename ?? alt}</Fallback>
  if (src && failedSrc === src) return <Fallback icon={<ImageOff size={40} aria-hidden />}>Preview isn’t available for this file.</Fallback>

  if (kind === 'image') return <img src={src} alt={alt} onError={fail} className={FRAME} />
  if (kind === 'video')
    return (
      <video
        src={src}
        poster={poster}
        aria-label={alt}
        controls
        playsInline
        preload="metadata"
        onError={fail}
        onLoadedMetadata={(event) => onDuration?.(event.currentTarget.duration)}
        className={FRAME}
      />
    )
  return (
    <div className="flex aspect-video w-full flex-col justify-center gap-5 rounded-panel bg-aubergine p-6">
      <Waveform className="h-2/5 w-full" />
      {src ? (
        <audio
          src={src}
          controls
          preload="metadata"
          aria-label={alt}
          onError={fail}
          onLoadedMetadata={(event) => onDuration?.(event.currentTarget.duration)}
          className="w-full"
        />
      ) : (
        <p className="text-center text-sm text-lilac">The recording isn’t included with this sample.</p>
      )}
    </div>
  )
}
