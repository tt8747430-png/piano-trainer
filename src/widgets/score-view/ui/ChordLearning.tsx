import { DIAGRAM_KEYS } from '@piano/music'
import { Check } from 'lucide-react'
import { useEffect, useEffectEvent, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { type DiagramChord, Piano } from '@/features/playback'
import { useServices } from '@/shared/lib/services'
import { Group } from '@piano/ui'
import { holdsChord } from '../model/holds-chord'
import { useHandKeys } from '../model/use-hand-keys'

export interface ChordLearn {
  readonly held: number
  readonly needed: number
  readonly onHeld: () => void
}

const HELD_SOUND = [{ kind: 'click', at: 0, accent: true }] as const

export function ChordLearning({
  chord,
  held,
  needed,
  onHeld,
}: { chord: DiagramChord } & ChordLearn) {
  const { t } = useTranslation('music')
  const { audio } = useServices()
  const keys = useHandKeys()
  const holding = holdsChord(keys, chord)
  const [ready, setReady] = useState(true)
  const [counted, setCounted] = useState(0)
  if (holding && ready) {
    setReady(false)
    setCounted(counted + 1)
  } else if (!ready && keys.size === 0) setReady(true)
  const learned = held >= needed
  const count = useEffectEvent(() => {
    if (learned) return
    audio.play(HELD_SOUND)
    onHeld()
  })
  useEffect(() => {
    if (counted > 0) count()
  }, [counted])
  const line = t(learned ? 'chordSheet.learned' : 'chordSheet.learn')
  const shown = Math.min(held, needed)
  return (
    <>
      <Group
        surface="bare"
        tag="h3"
        className="items-center"
        info={learned ? undefined : t('chordSheet.learnInfo', { count: needed })}
        title={
          <span className="flex min-h-7 items-center gap-2">
            {learned ? <Check aria-hidden className="size-5 text-success" /> : null}
            {line}
          </span>
        }
        label={line}
      >
        <p aria-live="polite" className="flex items-center gap-2 text-sm text-muted-foreground">
          <span aria-hidden className="flex gap-1.5">
            {Array.from({ length: needed }, (_, i) => (
              <span
                key={i}
                className="grid size-3 place-items-center rounded-full ring-2 ring-success ring-inset"
              >
                {i < shown ? (
                  <span className="size-3 rounded-full bg-success animate-in duration-move ease-out zoom-in-95 motion-reduce:animate-none" />
                ) : null}
              </span>
            ))}
          </span>
          <span className="tabular-nums">{t('chordSheet.held', { held: shown, needed })}</span>
        </p>
      </Group>
      <div data-base-ui-swipe-ignore="" className="w-full">
        <Piano range={DIAGRAM_KEYS} />
      </div>
    </>
  )
}
