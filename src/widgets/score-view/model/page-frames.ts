import type { SheetHeader } from '@/entities/piece'
import {
  frameTexts,
  holdsTitles,
  withoutTitles,
  type FrameFacts,
  type FrameText,
  type LaidPage,
  type StyleLayers,
} from '@/shared/lib/notation'

const lineOf = (text: string | undefined): readonly string[] => (text ? [text] : [])

export const headerFacts = (title: string, header: SheetHeader | undefined): FrameFacts => ({
  flowTitle: title,
  flowSubtitle: [...lineOf(header?.subtitle), ...lineOf(header?.movement)],
  composer: lineOf(header?.composer),
  lyricist: lineOf(header?.lyricist),
  arranger: lineOf(header?.arranger),
  copyright: header?.copyright,
})

export const titledPage = <T>(page: LaidPage<T>, first: boolean): boolean =>
  first && page.items.length > 0 && holdsTitles(page.template)

export const pageFrames = <T>(
  page: LaidPage<T>,
  titled: boolean,
  facts: FrameFacts,
  layers: StyleLayers,
): FrameText[] => frameTexts(titled ? withoutTitles(page.template) : page.template, facts, layers)
