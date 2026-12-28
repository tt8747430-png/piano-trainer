import { useEffect, useRef } from 'react'

export function RollPlayhead({
  playing,
  length,
  now,
}: {
  playing: { readonly at: number; readonly fromMs: number }
  length: number
  now: () => number
}) {
  const line = useRef<HTMLDivElement>(null)
  useEffect(() => {
    let frame = 0
    const follow = () => {
      const ms = playing.fromMs + Math.max(0, now() - playing.at) * 1000
      const shown = line.current
      if (!shown) return
      shown.style.transform = `translateX(${(ms / length) * 100}%)`
      shown.hidden = ms > length
      if (ms <= length) frame = requestAnimationFrame(follow)
    }
    follow()
    return () => cancelAnimationFrame(frame)
  }, [now, playing, length])
  return (
    <div ref={line} aria-hidden className="pointer-events-none absolute inset-0">
      <div className="absolute inset-y-0 left-0 w-1.5 -translate-x-1/2 border-x border-ink bg-play forced-color-adjust-none" />
    </div>
  )
}
