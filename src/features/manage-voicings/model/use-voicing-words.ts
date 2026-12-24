import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { useVoicingName } from '@/shared/i18n'
import {
  nameSymbol,
  printedNote,
  printedSymbol,
  shapeChord,
  shapeName,
  shapeNotes,
  shapeRoot,
  type Shape,
} from '@/shared/lib/music'

export interface VoicingWords {
  suggest(shape: Shape): string
  chord(shape: Shape): string
  notes(shape: Shape): string
}

export function useVoicingWords(): VoicingWords {
  const { t } = useTranslation('practice')
  const nameVoicing = useVoicingName()
  return useMemo(
    () => ({
      suggest: (shape) => {
        const named = shapeName(shape)
        if (!named) return t('voicings.unnamed')
        const kind =
          named.kind === undefined
            ? ''
            : named.kind === 'open' || named.kind === 'rootless'
              ? t(`voicings.kind.${named.kind}`)
              : nameVoicing(named.kind, 'inText')
        const symbol = named.suffix ? nameSymbol(printedSymbol(named.suffix)) : ''
        if (symbol) return kind ? `${symbol} ${kind}` : symbol
        if (shapeChord(shape)) return kind ? `${t('voicings.major')} ${kind}` : t('voicings.major')
        return kind.charAt(0).toUpperCase() + kind.slice(1)
      },
      chord: (shape) => {
        const found = shapeChord(shape)
        return found
          ? printedNote(found.chord.root) + printedSymbol(found.chord.suffix)
          : printedNote(shapeRoot(shape))
      },
      notes: (shape) =>
        shapeNotes(shape)
          .map((each) => printedNote(each.note))
          .join(' '),
    }),
    [t, nameVoicing],
  )
}
