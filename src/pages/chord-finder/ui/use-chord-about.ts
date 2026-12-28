import { useListFormat, useTonicName, useNoteSpelling } from '@piano/ui/lib'
import { INVERSION_NAMES } from '@piano/ui/music'
import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { useQualityName, useVoicingName } from '@/shared/i18n'
import {
  alteredSymbol,
  keysHolding,
  numeralText,
  printedSymbol,
  sameKey,
  voicingKind,
  writtenSymbol,
  type FoundChord,
  type Key,
  type LeftOut,
  type Midi,
} from '@piano/music'

const LEFT_OUT_WORDS = {
  '3rd': 'no3rd',
  '5th': 'no5th',
  '9th': 'no9th',
  '11th': 'no11th',
} as const satisfies Readonly<Record<LeftOut, string>>

export const chordLabel = (found: FoundChord, slash: boolean): string =>
  slash ? found.symbol : writtenSymbol(found.chord)

interface Telling {
  readonly keys?: readonly Midi[]
  readonly slash: boolean
}

export function useChordAbout(): (found: FoundChord, telling: Telling) => string[] {
  const { t } = useTranslation(['music', 'practice'])
  const nameQuality = useQualityName()
  const nameVoicing = useVoicingName()
  const nameTonic = useTonicName()
  const spell = useNoteSpelling()
  const list = useListFormat()
  return useCallback(
    (found, { keys, slash }) => {
      const word =
        found.inversion !== undefined && found.inversion >= 1
          ? INVERSION_NAMES[found.inversion]
          : undefined
      const inversion = !found.bass
        ? null
        : word
          ? t(`music:inversionName.${word}`)
          : slash
            ? null
            : t('practice:chordFinder.bass', { note: spell(found.bass) })
      const voicing = keys ? voicingKind(keys, found) : undefined
      const altered = alteredSymbol(found)
      const { root, quality } = found.chord
      const named = quality
        ? t('practice:chordFinder.named', {
            root: nameTonic(root),
            quality: nameQuality(quality),
          })
        : undefined
      const head = list(
        [named, inversion].filter((part): part is NonNullable<typeof part> => Boolean(part)),
      )
      return [
        ...(head ? [head] : []),
        ...found.leftOut.map((tone) => t(`practice:chordFinder.${LEFT_OUT_WORDS[tone]}`)),
        ...(voicing && voicing !== 'close'
          ? [voicing === 'open' ? t('practice:chordFinder.openVoicing') : nameVoicing(voicing)]
          : []),
        ...(altered ? [t('practice:chordFinder.altered', { symbol: printedSymbol(altered) })] : []),
      ]
    },
    [t, list, nameQuality, nameVoicing, nameTonic, spell],
  )
}

export function useChordNumeral(found: FoundChord | undefined, musicKey: Key): string | undefined {
  const quality = found?.chord.quality
  const there =
    found && quality
      ? keysHolding(found.chord.root, quality).find((holding) => sameKey(holding.key, musicKey))
      : undefined
  return there ? printedSymbol(numeralText(there.numeral)) : undefined
}
