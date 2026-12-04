import { useTranslation } from 'react-i18next'
import {
  beatUnit,
  feltBeatUnit,
  tempoMark,
  unitNote,
  type Meter,
  type TempoUnit,
} from '@/shared/lib/music'

export function useTempoText(piece: {
  readonly meter: Meter
  readonly tempo: number
  readonly tempoUnit?: TempoUnit | undefined
}): string {
  const { t } = useTranslation('music')
  const unit = piece.tempoUnit ?? feltBeatUnit(piece.meter)
  const mark = tempoMark(piece.tempo, unit, piece.meter)
  return unit === '4' && unit === beatUnit(piece.meter)
    ? t('bpm', { tempo: mark })
    : `${unitNote(unit)} = ${mark}`
}
