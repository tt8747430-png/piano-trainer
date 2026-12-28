import { useNoteSpelling } from '@piano/ui/lib'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { selectScaleStaff, useSettings } from '@/entities/settings'
import { characteristicDegree, noteFromParam, scaleDifferences, spellScale } from '@piano/music'
import { runStaff } from './run-staff'
import { scaleRunOf } from './scale-run'
import type { ScaleView } from './scale-view'

export function useWrittenScale(scale: ScaleView) {
  const { t } = useTranslation('practice')
  const spell = useNoteSpelling()
  const { root, kind, start, fingering, rhythm, hands, compare } = scale
  const layers = useSettings(selectScaleStaff)
  const { music, placed } = useMemo(
    () => scaleRunOf({ root, kind, start, octaves: 1, fingering, rhythm, hands, direction: 'up' }),
    [root, kind, start, fingering, rhythm, hands],
  )
  return useMemo(() => {
    const at = characteristicDegree(kind)
    const own = spellScale(noteFromParam(root), kind)
    const compared = new Map(
      compare
        ? scaleDifferences(noteFromParam(root), kind, compare).flatMap(({ at: place, note }) => {
            const degree = own[place]?.degree
            return degree ? [[degree, spell(note)] as const] : []
          })
        : [],
    )
    return runStaff(
      music,
      hands === 'lh' ? 'lh' : 'rh',
      placed,
      'fingers',
      layers,
      {
        whole: t('scaleStaff.whole'),
        half: t('scaleStaff.half'),
        wholeAndHalf: t('scaleStaff.wholeAndHalf'),
        tonic: t('scaleStaff.tonicName'),
        leading: t('scaleStaff.leadingName'),
        lower: t('scaleStaff.lower'),
        upper: t('scaleStaff.upper'),
        characteristic: t('scaleStaff.characteristic'),
      },
      at === undefined ? undefined : own[at]?.degree,
      compared,
    )
  }, [music, placed, hands, layers, t, root, kind, compare, spell])
}
