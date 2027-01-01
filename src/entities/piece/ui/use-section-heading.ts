import { useLocale } from '@piano/ui/lib'
import { useCallback, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { localText } from '@/shared/i18n'
import { sectionKindName } from '@piano/music/arrangement'
import type { PieceMusic } from '../model/music'
import { hasLoneVerse, sectionMarks, type SectionMark } from '../model/section-mark'
import { isDegreePiece, type Piece } from '../model/types'

const LETTER_OR_NUMBER = /^(?:\p{Lu}{1,2}\d?['’′]?|\d{1,3})$/u

export function useSectionHeading(): (section: SectionMark) => string {
  const { t } = useTranslation('piece')
  const locale = useLocale()
  return useCallback(
    (section) => {
      if (section.unnamed) return section.detail ? localText(section.detail, locale) : ''
      const base =
        section.kind === 'verse' && section.n !== undefined
          ? t('section.verseNumbered', { n: section.n })
          : section.kind === 'chorus' && section.last
            ? t('section.lastChorus')
            : section.kind === 'ending' && section.last
              ? t('section.lastEnding')
              : section.kind === 'part' && section.label
                ? LETTER_OR_NUMBER.test(section.label)
                  ? t('section.partLabelled', { label: section.label })
                  : section.label
                : sectionKindName(section.kind, locale)
      return section.detail
        ? t('section.withDetail', { section: base, detail: localText(section.detail, locale) })
        : base
    },
    [t, locale],
  )
}

export function usePieceHeadings(piece: Piece): readonly string[] {
  const headings = usePieceHeadingsOf()
  return useMemo(() => headings(piece), [piece, headings])
}

const NO_HEADINGS: readonly string[] = []

export function useSheetHeadingsOf(): (music: Pick<PieceMusic, 'lines'>) => readonly string[] {
  const heading = useSectionHeading()
  return useCallback(
    ({ lines }) => (hasLoneVerse(lines) ? NO_HEADINGS : sectionMarks(lines).map(heading)),
    [heading],
  )
}

export function useSheetHeadings(piece: Piece): readonly string[] {
  const headings = usePieceHeadings(piece)
  return !isDegreePiece(piece) && hasLoneVerse(piece.lines) ? NO_HEADINGS : headings
}

export function usePieceHeadingsOf(): (piece: Piece) => readonly string[] {
  const { t } = useTranslation('piece')
  const heading = useSectionHeading()
  return useCallback(
    (piece) => {
      if (!isDegreePiece(piece)) return sectionMarks(piece.lines).map(heading)
      return typeof piece.progression === 'string'
        ? [t('progression')]
        : sectionMarks(piece.progression).map(heading)
    },
    [heading, t],
  )
}
