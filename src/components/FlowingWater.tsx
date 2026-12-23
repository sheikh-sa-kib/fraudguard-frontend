import { useEffect, useRef } from 'react'
import { useStill } from '../lib/useMedia'
import type { WaterMessage } from './water.worker'

/**
 * Photos whose water can move. The map is made from the photo: red and green hold the direction of the
 * stream, blue holds where there is water. `box` is the part with water in it: left, top, right, bottom.
 */
const MAPS: Record<string, { map: string; box: [number, number, number, number] }> = {
  '/demo/waterfall-large.webp': { map: '/demo/waterfall-flow.png', box: [0.12, 0.32, 0.87, 0.89] },
}

/** Lies over the photo `src` and makes its water run. `dark` says whether the photo has turned dark. */
export function FlowingWater({ src, dark }: { src?: string; dark: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const still = useStill()
  const water = src && !still ? MAPS[src] : undefined
  const tell = useRef<((dark: boolean) => void) | null>(null)
  const latest = useRef(dark)
  useEffect(() => {
    latest.current = dark
    tell.current?.(dark)
  }, [dark])

  useEffect(() => {
    const place = ref.current
    if (!place || !water || !src || !('transferControlToOffscreen' in HTMLCanvasElement.prototype)) return
    let worker: Worker | undefined
    let near = false
    // Made here because a canvas can be handed over only once.
    const canvas = document.createElement('canvas')
    canvas.dataset.water = ''
    canvas.className = 'size-full opacity-0 transition-opacity duration-700'
    place.append(canvas)

    const send = () => worker?.postMessage({ near, dark: latest.current } satisfies WaterMessage)
    const begin = () => {
      if (worker) return
      worker = new Worker(new URL('./water.worker.ts', import.meta.url), { type: 'module' })
      worker.onmessage = () => {
        canvas.style.opacity = '1'
      }
      const [left, , right] = water.box
      // As many pixels as the photo covers on screen, up to what a modest graphics card draws 60 times a second.
      const width = Math.min(1500, Math.round((place.clientWidth / (right - left)) * Math.min(devicePixelRatio, 1.5)))
      const drawing = canvas.transferControlToOffscreen()
      const at = (path: string) => new URL(path, location.href).href
      worker.postMessage({ canvas: drawing, src: at(src), map: at(water.map), box: water.box, width } satisfies WaterMessage, [drawing])
      send()
    }
    tell.current = send
    // Runs only while it is on or close to the screen.
    const observer = new IntersectionObserver(
      ([entry]) => {
        near = entry.isIntersecting
        if (near) begin()
        send()
      },
      { rootMargin: '40% 0px' },
    )
    observer.observe(place)
    // Usually ready long before it is reached.
    const early = setTimeout(begin, 2500)
    return () => {
      clearTimeout(early)
      observer.disconnect()
      tell.current = null
      worker?.terminate()
      canvas.remove()
    }
  }, [src, water])

  if (!water) return null
  const [left, top, right, bottom] = water.box
  const percent = (value: number) => `${value * 100}%`
  return (
    // The same place and size as a 3:2 photo that covers this space.
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden [container-type:size]">
      <div className="absolute top-1/2 left-1/2 aspect-[3/2] w-[max(100cqw,150cqh)] -translate-1/2">
        <div
          ref={ref}
          style={{ left: percent(left), top: percent(top), width: percent(right - left), height: percent(bottom - top) }}
          className="absolute"
        />
      </div>
    </div>
  )
}
