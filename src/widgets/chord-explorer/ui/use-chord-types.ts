import { useTranslation } from 'react-i18next'
import {
  CHORD_FAMILIES,
  printedNote,
  printedSymbol,
  qualitiesIn,
  qualitySuffix,
  type ChordQuality,
  type SpelledNote,
} from '@/shared/lib/music'

interface ChordTypeGroup {
  readonly label: string
  readonly options: readonly {
    readonly value: ChordQuality
    readonly label: string
    readonly detail: string
  }[]
}

export function useChordTypes(root: SpelledNote): ChordTypeGroup[] {
  const { t } = useTranslation('music')
  return CHORD_FAMILIES.map((family) => ({
    label: t(`family.${family}`),
    options: qualitiesIn(family).map((each) => ({
      value: each,
      label: printedNote(root) + printedSymbol(qualitySuffix(each)),
      detail: t(`quality.${each}`),
    })),
  }))
}
