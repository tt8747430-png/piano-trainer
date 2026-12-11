import { Check } from 'lucide-react'
import { useEffect, useEffectEvent, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { DIAGRAM_KEYS, type DiagramChord } from '@/features/practice'
import { LiveKeyboard } from '@/features/live-keyboard'
import { useServices } from '@/shared/lib/services'
import { InfoTip } from '@/shared/ui'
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
      <div className="flex flex-col items-center gap-2">
        <p className="flex min-h-7 items-center gap-2 text-lg font-semibold">
          {learned ? <Check aria-hidden className="size-5 text-learned" /> : null}
          {line}
          {learned ? null : (
            <InfoTip name={line}>{t('chordSheet.learnInfo', { count: needed })}</InfoTip>
          )}
        </p>
        <p aria-live="polite" className="flex items-center gap-2 text-sm text-muted-foreground">
          <span aria-hidden className="flex gap-1.5">
            {Array.from({ length: needed }, (_, i) => (
              <span
                key={i}
                className="grid size-3 place-items-center rounded-pill ring-2 ring-learned ring-inset"
              >
                {i < shown ? (
                  <span className="size-3 rounded-pill bg-learned animate-in duration-move ease-out zoom-in-95 motion-reduce:animate-none" />
                ) : null}
              </span>
            ))}
          </span>
          <span className="tabular-nums">{t('chordSheet.held', { held: shown, needed })}</span>
        </p>
      </div>
      <div data-base-ui-swipe-ignore="" className="w-full">
        <LiveKeyboard range={DIAGRAM_KEYS} />
      </div>
    </>
  )
}
