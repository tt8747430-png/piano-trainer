import { printedSymbol, qualitySuffix, type ChordQuality } from '@piano/music'
import { useQualityName } from '@/shared/i18n'

interface QualityOption<Quality extends ChordQuality> {
  readonly value: Quality
  readonly label: string
  readonly title: string
  readonly detail?: string
}

export function useQualityOption(): <Quality extends ChordQuality>(
  quality: Quality,
) => QualityOption<Quality> {
  const nameQuality = useQualityName()
  return (quality) => {
    const symbol = printedSymbol(qualitySuffix(quality))
    const name = nameQuality(quality)
    return symbol
      ? { value: quality, label: symbol, title: name, detail: name }
      : { value: quality, label: name, title: name }
  }
}
