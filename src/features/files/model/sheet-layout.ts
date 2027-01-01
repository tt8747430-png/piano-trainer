const SIDES = 2
const BOOKLET_SHEET = 4

interface Size {
  readonly width: number
  readonly height: number
}

interface Box extends Size {
  readonly x: number
  readonly y: number
}

interface Sheet extends Size {
  readonly halves: readonly [first: Box, second: Box]
}

export function sheetFor(page: Size, booklet: boolean): Sheet {
  const long = Math.max(page.width, page.height)
  const short = Math.min(page.width, page.height)
  if (page.width > page.height && !booklet) {
    const half = { width: short, height: long / SIDES, x: 0 }
    return {
      width: short,
      height: long,
      halves: [
        { ...half, y: 0 },
        { ...half, y: half.height },
      ],
    }
  }
  const half = { width: long / SIDES, height: short, y: 0 }
  return {
    width: long,
    height: short,
    halves: [
      { ...half, x: 0 },
      { ...half, x: half.width },
    ],
  }
}

export function fitted(page: Size, { x, y, width, height }: Box): Box {
  const scale = Math.min(width / page.width, height / page.height)
  const own = { width: page.width * scale, height: page.height * scale }
  return { ...own, x: x + (width - own.width) / 2, y: y + (height - own.height) / 2 }
}

type Pair = readonly [first: number | null, second: number | null]

export function pagesOnSheets(count: number, booklet: boolean): Pair[] {
  const at = (page: number) => (page < count ? page : null)
  if (!booklet)
    return Array.from({ length: Math.ceil(count / SIDES) }, (_, sheet): Pair => [
      at(sheet * SIDES),
      at(sheet * SIDES + 1),
    ])
  const pages = Math.ceil(count / BOOKLET_SHEET) * BOOKLET_SHEET
  return Array.from({ length: pages / BOOKLET_SHEET }, (_, sheet): Pair[] => [
    [at(pages - 1 - sheet * SIDES), at(sheet * SIDES)],
    [at(sheet * SIDES + 1), at(pages - SIDES - sheet * SIDES)],
  ]).flat()
}
