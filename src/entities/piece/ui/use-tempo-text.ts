import { unbroken } from '@/shared/lib'
import { useTranslation } from 'react-i18next'
import {
  beatUnit,
  feltBeatUnit,
  tempoRange,
  unitNote,
  type Meter,
  type TempoUnit,
} from '@/shared/lib/music'

export function useTempoText(piece: {
  readonly meter: Meter
  readonly tempo: number
  readonly tempoTo?: number | undefined
  readonly tempoUnit?: TempoUnit | undefined
}): string {
  const { t } = useTranslation('music')
  const unit = piece.tempoUnit ?? feltBeatUnit(piece.meter)
  const mark = tempoRange(piece.tempo, piece.tempoTo, unit, piece.meter)
  return unit === '4' && unit === beatUnit(piece.meter)
    ? unbroken(t('bpm', { tempo: mark }))
    : `${unitNote(unit)} = ${mark}`
}
