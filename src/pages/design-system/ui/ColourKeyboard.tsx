import { midi, type Midi } from '@piano/music'
import { cn } from '@piano/ui/lib'
import { tokens } from '@piano/tokens'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useLiveVoice } from '@/shared/lib/services'
import { FAMILIES, INK_ON, rampOf, type Family } from '../model/colours'

const WHITE_KEYS = [60, 62, 64, 65, 67, 69, 71, 72, 74].map(midi)
const BLACK_AFTER = [0, 1, 3, 4, 5, 7]

const KEYS = WHITE_KEYS.flatMap((note, at) =>
  FAMILIES.slice(at, at + 1).map((family) => ({ family, note })),
)

function ColourKey({
  family,
  note,
  shown,
  onShow,
}: {
  family: Family
  note: Midi
  shown: boolean
  onShow: () => void
}) {
  const { t } = useTranslation('design')
  const voice = useLiveVoice()
  const press = () => {
    voice.down(note, [note])
    onShow()
  }
  const release = () => voice.up(note)
  return (
    <button
      type="button"
      aria-pressed={shown}
      aria-label={t(`families.${family}`)}
      onPointerDown={press}
      onPointerUp={release}
      onPointerLeave={release}
      onPointerCancel={release}
      onKeyDown={(event) => {
        if (!event.repeat && (event.key === 'Enter' || event.key === ' ')) press()
      }}
      onKeyUp={release}
      onBlur={release}
      className={cn(
        'group relative flex h-56 flex-1 touch-manipulation items-end justify-center overflow-hidden rounded-b-control pb-8 text-sm font-semibold transition-transform duration-press ease-out select-none focus-visible:z-score-zone active:translate-y-1 lg:h-72',
        INK_ON[family],
      )}
      style={{ background: `var(--p-${family}-500)` }}
    >
      <span
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-4 origin-bottom transition-transform duration-press ease-out group-active:scale-y-25"
        style={{ background: `var(--p-${family}-700)` }}
      />
      <span aria-hidden className="max-md:hidden">
        {t(`families.${family}`)}
      </span>
      <span
        aria-hidden
        className="absolute bottom-1 size-2 rounded-full bg-(--p-ink-0) opacity-0 group-aria-pressed:opacity-100"
      />
    </button>
  )
}

export function ColourKeyboard() {
  const { t } = useTranslation('design')
  const [shown, setShown] = useState<Family>('blue')
  return (
    <div className="flex flex-col">
      <div role="group" aria-label={t('families.label')} className="relative flex gap-1">
        {KEYS.map(({ family, note }) => (
          <ColourKey
            key={family}
            family={family}
            note={note}
            shown={family === shown}
            onShow={() => setShown(family)}
          />
        ))}
        {BLACK_AFTER.map((at) => (
          <span
            key={at}
            aria-hidden
            className="pointer-events-none absolute top-0 z-raised h-32 w-[6%] -translate-x-1/2 overflow-hidden rounded-b-control bg-(--p-ink-950) lg:h-44"
            style={{ left: `${((at + 1) * 100) / KEYS.length}%` }}
          >
            <span className="absolute inset-x-0 bottom-0 h-3 bg-(--p-ink-700)" />
          </span>
        ))}
      </div>
      <ol aria-label={t(`families.${shown}`)} className="mt-2 flex h-12">
        {rampOf(shown).map(({ name, step, value, ink }) => (
          <li
            key={name}
            className="grid flex-1 place-items-center font-mono text-xs"
            style={{ background: value, color: tokens.palette[ink] }}
          >
            <span className="max-md:sr-only">{step}</span>
          </li>
        ))}
      </ol>
    </div>
  )
}
