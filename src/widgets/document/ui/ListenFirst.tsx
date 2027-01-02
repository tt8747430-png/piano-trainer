import { createVisitState } from '@/shared/lib'
import { Eye } from 'lucide-react'
import { useRef, useState, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { useTranslation } from 'react-i18next'
import { usePlayback } from '@/shared/lib/services'
import { Button, PlayButton } from '@piano/ui'
import { heardSounds, type HeardBlock } from '../model/listen-sounds'

const useRevealed = createVisitState<boolean>()

export function ListenFirst({ block, children }: { block: HeardBlock; children: ReactNode }) {
  const { t } = useTranslation('learn')
  const playback = usePlayback<'heard'>()
  const [heard, setHeard] = useState(false)
  const [shown, setShown] = useRevealed(JSON.stringify(block), false)
  const example = useRef<HTMLDivElement>(null)
  if (shown) return <div ref={example}>{children}</div>
  const playing = playback.playing === 'heard'
  return (
    <section aria-label={t('listen.title')} className="flex flex-col gap-3 card p-4">
      <div data-playing={playing || undefined} className="relative grid h-24 place-items-center">
        {[0, 1, 2, 3, 4].map((line) => (
          <span
            key={line}
            aria-hidden
            className="absolute inset-x-0 h-px bg-foreground/35 in-data-playing:motion-safe:animate-[listen-ripple_1.4s_ease-in-out_infinite]"
            style={{ top: `${20 + line * 15}%`, animationDelay: `${line * 0.12}s` }}
          />
        ))}
        <PlayButton
          size="large"
          label={t(heard ? 'listen.again' : 'listen.play')}
          playing={playing}
          onPlay={() => {
            setHeard(true)
            playback.toggle('heard', () => heardSounds(block))
          }}
          className="relative z-raised"
        />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="min-w-0 flex-1 text-base text-pretty">
          {t(heard ? 'listen.think' : 'listen.title')}
        </p>
        <Button
          tone="outline"
          icon={Eye}
          disabled={!heard}
          onClick={() => {
            playback.stop()
            flushSync(() => setShown(true))
            example.current?.querySelector('button')?.focus()
          }}
        >
          {t('listen.show')}
        </Button>
      </div>
    </section>
  )
}
