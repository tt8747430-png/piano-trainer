import { useTranslation } from 'react-i18next'
import { CHORD_SIZES, lastInversion, type ChordSize, type Hands } from '@piano/music'
import { HandSwatch } from './HandsPicture'
import { INVERSION_NAMES } from './inversion-names'
import { optionPicture } from './option-picture'
import type { Option } from '../option'

const HANDS_ORDER: readonly Hands[] = ['lh', 'both', 'rh']

export function useHandsOptions({
  hands = HANDS_ORDER,
  painted = false,
}: { hands?: readonly Hands[]; painted?: boolean } = {}): Option<Hands>[] {
  const { t } = useTranslation('common')
  return HANDS_ORDER.filter((each) => hands.includes(each)).map((each) => ({
    value: each,
    label: t(`handsShort.${each}`),
    icon: painted ? (
      <span className="flex gap-1">
        {each === 'both' ? (
          <>
            <HandSwatch hand="lh" />
            <HandSwatch hand="rh" />
          </>
        ) : (
          <HandSwatch hand={each} />
        )}
      </span>
    ) : undefined,
  }))
}

export function useInversionOptions(
  notes: number,
  greyed?: (inversion: number) => string | undefined,
): Option<number>[] {
  const { t } = useTranslation('music')
  return INVERSION_NAMES.slice(0, lastInversion(notes) + 1).map((name, inversion) => ({
    value: inversion,
    label: t(`inversion.${name}`),
    icon: optionPicture({ inversion, notes }),
    reason: greyed?.(inversion),
  }))
}

export function useChordSizeOptions(): Option<ChordSize>[] {
  const { t } = useTranslation('music')
  return CHORD_SIZES.map((size) => ({
    value: size,
    label: t(`chordSizeShort.${size}`),
    title: t(`chordSize.${size}`),
  }))
}
