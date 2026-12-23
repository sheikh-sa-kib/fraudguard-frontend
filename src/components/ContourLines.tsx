/** Contour lines for the hero edges. Generated once, drawn in on load, then static. */
const LINES = 22
const HEIGHT = 420

function path(index: number): string {
  const points: string[] = []
  for (let y = -10; y <= HEIGHT + 10; y += 6) {
    const drift = index * 12.5 - 70
    const bend = 62 * Math.sin(y / 88 + index * 0.075 + 0.4)
    const ripple = 13 * Math.sin(y / 34 + index * 0.19)
    const flare = 60 * (y / HEIGHT) ** 2 * (index / LINES)
    points.push(`${(drift + bend + ripple + flare).toFixed(1)} ${y}`)
  }
  return `M${points.join('L')}`
}

const PATHS = Array.from({ length: LINES }, (_, index) => path(index))

export function ContourLines({ side }: { side: 'left' | 'right' }) {
  return (
    <svg
      viewBox={`0 0 340 ${HEIGHT}`}
      preserveAspectRatio="xMinYMid slice"
      aria-hidden
      className={`contour pointer-events-none absolute inset-y-0 hidden h-full w-[24%] md:block ${side === 'left' ? 'left-0' : 'right-0 -scale-x-100'}`}
    >
      <g fill="none" stroke="#9B5BF0" strokeWidth="1.1" strokeLinejoin="round">
        {PATHS.map((d, index) => (
          <path key={index} d={d} pathLength={1} opacity={0.9 - index * 0.036} style={{ animationDelay: `${index * 25}ms` }} />
        ))}
      </g>
    </svg>
  )
}
