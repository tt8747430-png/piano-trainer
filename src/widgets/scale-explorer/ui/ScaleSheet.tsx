import { useMemo, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { notate, type StaffId, type TimedMusic } from '@/shared/lib/notation'
import type { Hands } from '@/shared/lib/schedule'
import { useElementSize } from '@/shared/lib'
import { TappableStaff } from '@/features/play-example'

const NOTE_TEMPO = 96

const UNITS_A_SCALE = 3600 / 7
const MOST_WIDTH = 640
const HEIGHT_A_WIDTH = 168 / 360

const MUTED: Readonly<Record<Hands, StaffId | undefined>> = {
  both: undefined,
  rh: 'bass',
  lh: 'treble',
}

export function ScaleSheet({
  music,
  hands,
  fingers,
}: {
  music: TimedMusic
  hands: Hands
  fingers: boolean
}) {
  const { t } = useTranslation('music')
  const score = useMemo(() => notate(music), [music])
  const box = useRef<HTMLElement>(null)
  const { width: room } = useElementSize(box)
  const width = Math.min(room, MOST_WIDTH)
  return (
    <section
      ref={box}
      aria-label={t('sheet.label')}
      className="flex items-center justify-center"
      style={{ minHeight: width * HEIGHT_A_WIDTH }}
    >
      {width > 0 ? (
        <TappableStaff
          music={music}
          score={score}
          fingers={fingers}
          muted={MUTED[hands]}
          scale={width / UNITS_A_SCALE}
          fill={width}
          tempo={NOTE_TEMPO}
        />
      ) : null}
    </section>
  )
}
