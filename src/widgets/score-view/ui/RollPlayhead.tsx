import { useEffect, useRef } from 'react'
import { useServices } from '@/shared/lib/services'

export function RollPlayhead({
  playing,
  length,
}: {
  playing: { readonly at: number; readonly fromMs: number }
  length: number
}) {
  const { audio } = useServices()
  const line = useRef<HTMLDivElement>(null)
  useEffect(() => {
    let frame = 0
    const follow = () => {
      const ms = playing.fromMs + Math.max(0, audio.now() - playing.at) * 1000
      const shown = line.current
      if (!shown) return
      shown.style.transform = `translateX(${(ms / length) * 100}%)`
      shown.hidden = ms > length
      if (ms <= length) frame = requestAnimationFrame(follow)
    }
    follow()
    return () => cancelAnimationFrame(frame)
  }, [audio, playing, length])
  return (
    <div ref={line} aria-hidden className="pointer-events-none absolute inset-0">
      <div className="absolute inset-y-0 left-0 w-px bg-primary" />
    </div>
  )
}
