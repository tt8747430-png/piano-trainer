import { useTranslation } from 'react-i18next'
import type { ParagraphStyle } from '@/shared/lib/notation'

export const NAMED_PARAGRAPHS = [
  'barnumbers_part',
  'barnumbers_score',
  'composer',
  'copyright',
  'defaulttext',
  'figuredbasstastosolo',
  'flowtitle',
  'galleyviewsmarginlabels',
  'header',
  'instrumentchangelabels',
  'layoutname',
  'lyricist',
  'pagenumber',
  'playergrouplabels',
  'condensationlabels',
  'repeatcount',
  'stafflabels',
  'stafflabelsinner',
  'stafflabelsgrid',
  'tacet',
  'title',
  'tempo',
  'rehearsalmarks',
  'lyrics',
  'chordsymbols',
] as const

export const namedParagraph = (id: string) =>
  NAMED_PARAGRAPHS.find((key) => `paragraph.${key.replace('_', '.')}` === id)

export function useParagraphName(): (style: ParagraphStyle) => string {
  const { t } = useTranslation('editor')
  return (style) => {
    if (style.name !== undefined) return style.name
    const key = namedParagraph(style.id)
    return key === undefined ? style.id : t(`words.paragraphStyles.${key}`)
  }
}
