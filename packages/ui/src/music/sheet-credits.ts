export interface SheetCreditLines {
  readonly subtitle?: string
  readonly movement?: string
  readonly composer?: string
  readonly lyricist?: string
  readonly arranger?: string
  readonly translator?: string
  readonly tune?: string
}

const PRINTED = [
  'subtitle',
  'movement',
  'composer',
  'lyricist',
  'arranger',
  'translator',
  'tune',
] as const

const ROW = 24
export const CREDITS_GAP = 4

export const hasCredits = (credits: SheetCreditLines | undefined): credits is SheetCreditLines =>
  credits !== undefined && PRINTED.some((field) => credits[field] !== undefined)

const PAGE_TITLE = 33
export const PAGE_HEAD_GAP = 16
export const PHONE_HEAD_GAP = 12
const PAGE_CREDIT_ROW = 18

export function pageHeadRoom(credits: SheetCreditLines | undefined): number {
  if (!hasCredits(credits)) return PAGE_TITLE
  const lines = [credits.subtitle, credits.movement].filter((line) => line !== undefined).length
  const titles = lines === 0 ? 0 : CREDITS_GAP + ROW * lines
  const words =
    Number(credits.lyricist !== undefined && credits.lyricist !== credits.composer) +
    Number(credits.translator !== undefined)
  const music =
    Number(credits.composer !== undefined || credits.lyricist !== undefined) +
    Number(credits.tune !== undefined) +
    Number(credits.arranger !== undefined)
  const rows = Math.max(words, music)
  return PAGE_TITLE + titles + (rows > 0 ? PAGE_HEAD_GAP + PAGE_CREDIT_ROW * rows : 0)
}

const END_TEXT_ROW = 22
const END_TEXT_CHAR = 8.5

export function endTextHeight(text: string, width: number): number {
  const perRow = Math.max(20, Math.floor(width / END_TEXT_CHAR))
  return (
    text
      .split('\n')
      .reduce((rows, line) => rows + Math.max(1, Math.ceil(line.length / perRow)), 0) * END_TEXT_ROW
  )
}
