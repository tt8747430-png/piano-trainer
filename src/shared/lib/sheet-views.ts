/**
 * How a score is laid out (ADR 0096, R74: Page and Panorama only, as Flat's editor and Dorico's Page
 * and Galley views), in the order it is offered: A4 pages as it will print, or one line scrolled
 * across. The sheet music's layout in the Player's View and the editor's, saved for every piece.
 */
export const SHEET_VIEWS = ['page', 'panorama'] as const
export type SheetView = (typeof SHEET_VIEWS)[number]

/**
 * How a sheet is laid out: a learner's view, or a run's lines down the screen (the run boards'
 * `PV_RUN`: an exercise or a walk in two lines over the keys), which no learner chooses.
 */
export type SheetLayout = SheetView | 'lines'

/** An A4 page in CSS pixels at 96 dpi, and its margin: Flat's 17.2 mm (the boards' `A4PAGE`). */
export const PAGE = { width: 794, height: 1123, margin: 65 } as const

/**
 * The engraving's size on a page, as it prints (ADR 0096; the boards' `A4PAGE`): a 7 mm staff, 26.5
 * px of the 40 a staff engraves at, Dorico's default space (1.75 mm) and Donemus' rastral 3 for piano
 * music. The page canvas zooms it to the screen, so a page is never laid out again for a narrow one.
 */
export const PRINT_SCALE = 26.5 / 40

/**
 * The most a gap between systems grows by to fill a page (ADR 0087), in CSS px at print size: ten
 * staff spaces (6.6 px each at `PRINT_SCALE`). LilyPond spreads a page's systems over all of it
 * (`ragged-bottom` off, `system-system-spacing`'s stretchability) and MuseScore up to its Max. system
 * distance (15 spaces); a page of two systems spread over A4 reads as gaps, so a gap grows only so
 * far and what is left stays at the page's foot.
 */
export const PAGE_STRETCH = 66

/**
 * Items of known height dealt onto pages of `room`, in order: an item starts a new page where it does
 * not fit on the one begun, or where it breaks the page before it (a page break, ADR 0097); one
 * taller than a page has a page of its own. A heading never ends a page: it goes over with the item
 * after it.
 */
export function paginate<T>(
  items: readonly T[],
  heightOf: (item: T) => number,
  room: number,
  keepsWithNext: (item: T) => boolean = () => false,
  breaksBefore: (item: T) => boolean = () => false,
): T[][] {
  const pages: T[][] = []
  let page: T[] = []
  let used = 0
  items.forEach((item, index) => {
    const next = items[index + 1]
    const height = heightOf(item) + (keepsWithNext(item) && next !== undefined ? heightOf(next) : 0)
    if (page.length > 0 && (used + height > room || breaksBefore(item))) {
      pages.push(page)
      page = []
      used = 0
    }
    page.push(item)
    used += heightOf(item)
  })
  if (page.length > 0) pages.push(page)
  return pages
}
