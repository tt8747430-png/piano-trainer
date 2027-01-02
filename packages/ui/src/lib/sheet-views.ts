export const SHEET_VIEWS = ['page', 'panorama'] as const
export type SheetView = (typeof SHEET_VIEWS)[number]

export const PHONE_SHEET_VIEWS = ['page', 'reflow', 'panorama'] as const
export type PhoneSheetView = (typeof PHONE_SHEET_VIEWS)[number]

export type SheetLayout = PhoneSheetView | 'lines'

const STAFF_HEIGHT = 40
const MM_PER_INCH = 25.4
export const PX_PER_MM = 96 / MM_PER_INCH

export interface PageFormat {
  readonly width: number
  readonly height: number
  readonly margins: {
    readonly top: number
    readonly bottom: number
    readonly left: number
    readonly right: number
  }
}

export const pageRoom = ({ width, height, margins }: PageFormat) => ({
  width: width - margins.left - margins.right,
  height: height - margins.top - margins.bottom,
})

const PRINT_STAFF_MM = 7
export const PRINT_SCALE = (PRINT_STAFF_MM * PX_PER_MM) / STAFF_HEIGHT

export const PAGE_STRETCH = 66

export const JUSTIFY_FROM = 0.6

export const PANORAMA_STAFF_SPACE = 1.3

export const PANORAMA_MARGIN = { top: 32, side: 40, bottom: 40 } as const

export function paginate<T>(
  items: readonly T[],
  heightOf: (item: T) => number,
  room: number,
  keepsWithNext: (item: T) => boolean = () => false,
  breaksBefore: (item: T) => boolean = () => false,
  usedAbove = 0,
): T[][] {
  const pages: T[][] = []
  let page: T[] = []
  let used = usedAbove
  items.forEach((item, index) => {
    const next = items[index + 1]
    const height = heightOf(item) + (keepsWithNext(item) && next !== undefined ? heightOf(next) : 0)
    if ((page.length > 0 || used > 0) && (used + height > room || breaksBefore(item))) {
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

export const PAGE_FOLLOWS = ['turn', 'scroll', 'still'] as const
export type PageFollow = (typeof PAGE_FOLLOWS)[number]
