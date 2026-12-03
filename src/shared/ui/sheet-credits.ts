/** What a score prints under its title (Flat's credits), each line as the learner typed it. */
export interface SheetCreditLines {
  readonly subtitle?: string
  readonly composer?: string
  readonly lyricist?: string
  readonly arranger?: string
  readonly translator?: string
  /** A hymn tune's own name, printed under the subtitle in capitals. */
  readonly tune?: string
}

/** The lines a score prints under its title: its source, year and copyright are not among them. */
const PRINTED = ['subtitle', 'composer', 'lyricist', 'arranger', 'translator', 'tune'] as const

/** A credits row's height, in CSS px at print size: the subtitle's and each name's. */
const ROW = 24
/** The room between the title and its credits, in CSS px. */
export const CREDITS_GAP = 4

/** Whether a score prints any credits under its title. */
export const hasCredits = (credits: SheetCreditLines | undefined): credits is SheetCreditLines =>
  credits !== undefined && PRINTED.some((field) => credits[field] !== undefined)

/**
 * A page's head as the boards' `A4PAGE` prints it, in CSS px at print size: the title 30 at 1.1, 16 to
 * the credits, each of their lines 13 at 18 (the subtitle's 24 under the title first).
 */
const PAGE_TITLE = 33
export const PAGE_HEAD_GAP = 16
/** The room between the title and the credits on a phone's page (the PlayerApp board's 12). */
export const PHONE_HEAD_GAP = 12
const PAGE_CREDIT_ROW = 18

/** The room a page's head takes over its first system: its title, its subtitle and its credits. */
export function pageHeadRoom(credits: SheetCreditLines | undefined): number {
  if (!hasCredits(credits)) return PAGE_TITLE
  const subtitle = credits.subtitle === undefined ? 0 : CREDITS_GAP + ROW
  const words =
    Number(credits.lyricist !== undefined && credits.lyricist !== credits.composer) +
    Number(credits.translator !== undefined)
  const music =
    Number(credits.composer !== undefined || credits.lyricist !== undefined) +
    Number(credits.tune !== undefined) +
    Number(credits.arranger !== undefined)
  const rows = Math.max(words, music)
  return PAGE_TITLE + subtitle + (rows > 0 ? PAGE_HEAD_GAP + PAGE_CREDIT_ROW * rows : 0)
}
