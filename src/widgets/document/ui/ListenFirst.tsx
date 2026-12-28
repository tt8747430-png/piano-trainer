import { createVisitState } from '@/shared/lib'
import { Eye, Play, Square } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { usePlayback } from '@/shared/lib/services'
import { Button } from '@piano/ui/primitives/button'
import { heardSounds, type HeardBlock } from '../model/listen-sounds'

const useRevealed = createVisitState<boolean>()

export function ListenFirst({ block, children }: { block: HeardBlock; children: ReactNode }) {
  const { t } = useTranslation(['learn', 'common'])
  const playback = usePlayback<'heard'>()
  const [heard, setHeard] = useState(false)
  const [shown, setShown] = useRevealed(JSON.stringify(block), false)
  if (shown) return children
  const playing = playback.playing === 'heard'
  return (
    <section aria-label={t('learn:listen.title')} className="flex flex-col gap-3 card p-4">
      <div data-playing={playing || undefined} className="relative grid h-24 place-items-center">
        {[0, 1, 2, 3, 4].map((line) => (
          <span
            key={line}
            aria-hidden
            className="absolute inset-x-0 h-px bg-foreground/35 in-data-playing:motion-safe:animate-[listen-ripple_1.4s_ease-in-out_infinite]"
            style={{ top: `${20 + line * 15}%`, animationDelay: `${line * 0.12}s` }}
          />
        ))}
        <button
          type="button"
          aria-label={
            playing ? t('common:stop') : t(heard ? 'learn:listen.again' : 'learn:listen.play')
          }
          onClick={() => {
            setHeard(true)
            playback.toggle('heard', () => heardSounds(block))
          }}
          className="relative z-10 grid size-16 place-items-center rounded-control bg-primary text-primary-foreground transition-transform duration-quick active:scale-95"
        >
          {playing ? (
            <Square aria-hidden className="size-6 fill-current" />
          ) : (
            <Play aria-hidden className="size-7 translate-x-0.5 fill-current" />
          )}
        </button>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="min-w-0 flex-1 text-base text-pretty">
          {t(heard ? 'learn:listen.think' : 'learn:listen.title')}
        </p>
        <Button
          variant="quiet"
          disabled={!heard}
          onClick={() => {
            if (playing) playback.toggle('heard', () => [])
            setShown(true)
          }}
        >
          <Eye aria-hidden />
          {t('learn:listen.show')}
        </Button>
      </div>
    </section>
  )
}
