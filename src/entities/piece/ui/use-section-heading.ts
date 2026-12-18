import { useCallback, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { localText, useLocale } from '@/shared/i18n'
import { sectionKindName } from '@/shared/lib/arrangement'
import { isDegreePiece, type Piece, type Section } from '../model/types'

export function useSectionHeading(): (section: Section) => string {
  const { t } = useTranslation('piece')
  const locale = useLocale()
  return useCallback(
    (section) => {
      const base =
        section.kind === 'verse' && section.n !== undefined
          ? t('section.verseNumbered', { n: section.n })
          : section.kind === 'chorus' && section.last
            ? t('section.lastChorus')
            : section.kind === 'ending' && section.last
              ? t('section.lastEnding')
              : section.kind === 'part' && section.label
                ? t('section.partLabelled', { label: section.label })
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

export function usePieceHeadingsOf(): (piece: Piece) => readonly string[] {
  const { t } = useTranslation('piece')
  const heading = useSectionHeading()
  return useCallback(
    (piece) => {
      if (!isDegreePiece(piece)) return piece.sections.map(heading)
      return typeof piece.progression === 'string'
        ? [t('progression')]
        : piece.progression.map(heading)
    },
    [heading, t],
  )
}
