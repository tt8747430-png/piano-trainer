import { isOneOf } from '@piano/ui/lib'
import { useTranslation } from 'react-i18next'
import { ARTICULATIONS, SIDE_PEDALS } from '@piano/music'

const isArticulation = isOneOf(ARTICULATIONS)

const PRINTED_MARKS = [
  'dynamic',
  'expression',
  'swing',
  'numeral',
  'nashville',
  'text',
  'figures',
  'ornament',
  'arpeggio',
  'glissando',
  'octave',
  'bracket',
  'upright',
  'slur',
  'hairpin',
  'noteLine',
  'pedal',
  ...SIDE_PEDALS,
  'lv',
] as const
const isPrintedMark = isOneOf(PRINTED_MARKS)

export function useMarkName(): (kind: string) => string {
  const { t } = useTranslation('editor')
  return (kind) => {
    if (isArticulation(kind)) return t(`marks.${kind}`)
    if (kind.startsWith('finger')) return t('printed.mark.fingering')
    if (kind.startsWith('tie')) return t('printed.mark.tie')
    return isPrintedMark(kind) ? t(`printed.mark.${kind}`) : t('printed.mark.other')
  }
}
