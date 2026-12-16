import { fullLayout, type PieceMusic, readDraft } from '@/entities/piece'
import { downloadFile, fileTitle } from '@/shared/lib'
import {
  isSingleStaff,
  type Score,
  type StaffId,
  notate,
  pageLabels,
  shortStaffName,
  staffPlace,
  type HeadCredits,
  type StaffLabels,
} from '@/shared/lib/notation'
import { writePdf, type PdfPage } from '@/shared/lib/pdf'
import { writeZip } from '@/shared/lib/zip'
import { pageGraphics } from '@/shared/ui/score'
import { draftMusic } from './draft-music'
import { pageSetup } from './page-setup'

const SVG_TYPE = 'image/svg+xml'
const PNG_TYPE = 'image/png'
const DOTS_PER_MM = 300 / 25.4
const POINTS_PER_MM = 72 / 25.4
const JPEG_TYPE = 'image/jpeg'
const JPEG_QUALITY = 0.92
const PDF_TYPE = 'application/pdf'

export const GRAPHICS_FORMATS = ['pdf', 'parts', 'twoUp', 'booklet', 'svg', 'png'] as const
export type GraphicsFormat = (typeof GRAPHICS_FORMATS)[number]
export const PDF_FORMATS: readonly GraphicsFormat[] = ['pdf', 'parts', 'twoUp', 'booklet']
export const GRAPHICS_WORDS = {
  pdf: 'pdf',
  parts: 'parts',
  twoUp: 'twoUp',
  booklet: 'booklet',
  svg: 'graphics',
  png: 'image',
} as const satisfies Record<GraphicsFormat, string>
const ZIP_TYPE = 'application/zip'

export interface GraphicsNames {
  readonly title: string
  readonly staffNames: readonly (string | undefined)[]
  readonly piano: string
  readonly pianoShort: string
  readonly credits: HeadCredits
  readonly files: GraphicsFileNames
}

interface GraphicsFileNames {
  readonly part: (title: string, part: string) => string
  readonly parts: (title: string) => string
  readonly booklet: (title: string) => string
  readonly twoUp: (title: string) => string
}

const millimetres = (svg: string, side: 'width' | 'height') =>
  Number.parseFloat(svg.match(new RegExp(`\\s${side}="([\\d.]+)mm"`))?.[1] ?? '0')

async function pageCanvas(svg: string): Promise<HTMLCanvasElement> {
  const page = new Image()
  const url = URL.createObjectURL(new Blob([svg], { type: SVG_TYPE }))
  try {
    page.src = url
    await page.decode()
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(millimetres(svg, 'width') * DOTS_PER_MM) || page.naturalWidth
    canvas.height = Math.round(millimetres(svg, 'height') * DOTS_PER_MM) || page.naturalHeight
    const paint = canvas.getContext('2d')
    if (!paint) throw new Error('No canvas to draw the page on')
    paint.fillStyle = '#ffffff'
    paint.fillRect(0, 0, canvas.width, canvas.height)
    paint.drawImage(page, 0, 0, canvas.width, canvas.height)
    return canvas
  } finally {
    URL.revokeObjectURL(url)
  }
}

async function canvasBytes(
  canvas: HTMLCanvasElement,
  type: string,
  quality?: number,
): Promise<Uint8Array<ArrayBuffer>> {
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, type, quality))
  if (!blob) throw new Error('The page could not be made an image')
  return new Uint8Array(await blob.arrayBuffer())
}

const pagePng = async (svg: string) => canvasBytes(await pageCanvas(svg), PNG_TYPE)

async function pdfPage(svg: string): Promise<PdfPage> {
  const canvas = await pageCanvas(svg)
  return {
    jpeg: await canvasBytes(canvas, JPEG_TYPE, JPEG_QUALITY),
    pixels: { width: canvas.width, height: canvas.height },
    points: {
      width: millimetres(svg, 'width') * POINTS_PER_MM,
      height: millimetres(svg, 'height') * POINTS_PER_MM,
    },
  }
}

const SIDES = 2
const BOOKLET_SHEET = 4

function bookletOrder(count: number): (number | null)[] {
  const pages = Math.ceil(count / BOOKLET_SHEET) * BOOKLET_SHEET
  const at = (page: number) => (page < count ? page : null)
  return Array.from({ length: pages / BOOKLET_SHEET }, (_, sheet) => [
    at(pages - 1 - sheet * SIDES),
    at(sheet * SIDES),
    at(sheet * SIDES + 1),
    at(pages - SIDES - sheet * SIDES),
  ]).flat()
}

async function sheetPage(
  pages: readonly (HTMLCanvasElement | null)[],
  svg: string,
): Promise<PdfPage> {
  const wide = millimetres(svg, 'width')
  const high = millimetres(svg, 'height')
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(high * DOTS_PER_MM)
  canvas.height = Math.round(wide * DOTS_PER_MM)
  const paint = canvas.getContext('2d')
  if (!paint) throw new Error('No canvas to draw the sheet on')
  paint.fillStyle = '#ffffff'
  paint.fillRect(0, 0, canvas.width, canvas.height)
  const half = canvas.width / SIDES
  pages.forEach((page, side) => {
    if (!page) return
    const scale = Math.min(half / page.width, canvas.height / page.height)
    const width = page.width * scale
    const height = page.height * scale
    paint.drawImage(
      page,
      side * half + (half - width) / SIDES,
      (canvas.height - height) / SIDES,
      width,
      height,
    )
  })
  return {
    jpeg: await canvasBytes(canvas, JPEG_TYPE, JPEG_QUALITY),
    pixels: { width: canvas.width, height: canvas.height },
    points: { width: high * POINTS_PER_MM, height: wide * POINTS_PER_MM },
  }
}

async function sheetsOf(pages: readonly string[], booklet: boolean): Promise<PdfPage[]> {
  const [first] = pages
  if (first === undefined) return []
  const canvases = await Promise.all(pages.map(pageCanvas))
  const order = booklet ? bookletOrder(pages.length) : canvases.map((_, at) => at)
  const sheets: PdfPage[] = []
  for (let at = 0; at < order.length; at += SIDES) {
    const pair = order
      .slice(at, at + SIDES)
      .map((page) => (page === null ? null : (canvases[page] ?? null)))
    sheets.push(await sheetPage(pair, first))
  }
  return sheets
}

function partsOf(score: Score, names: readonly (string | undefined)[]): StaffId[][] {
  const parts: StaffId[][] = []
  let lastName: string | undefined
  for (const staff of score.staves) {
    const name = isSingleStaff(staff) ? names[staffPlace(staff)] : undefined
    const last = parts.at(-1)
    const together =
      last?.[0] !== undefined
        ? isSingleStaff(staff)
          ? isSingleStaff(last[0]) && name !== undefined && name === lastName
          : !isSingleStaff(last[0])
        : false
    if (last && together) last.push(staff)
    else parts.push([staff])
    lastName = name
  }
  return parts
}

export const instrumentCount = (names: readonly (string | undefined)[], piano: boolean): number =>
  names.filter((name, at) => at === 0 || name === undefined || name !== names[at - 1]).length +
  (piano ? 1 : 0)

export async function exportGraphics(
  music: PieceMusic,
  names: GraphicsNames,
  format: GraphicsFormat,
): Promise<void> {
  const draft = readDraft(music)
  const score = notate(draftMusic(draft))
  const single = score.staves.filter(isSingleStaff)
  const named: StaffLabels = {
    ...Object.fromEntries(
      single.flatMap((staff) => {
        const text = names.staffNames[staffPlace(staff)]
        return text ? [[staff, { text, short: shortStaffName(text) }]] : []
      }),
    ),
    ...(single.length > 0 && score.staves.some((staff) => !isSingleStaff(staff))
      ? { piano: { text: names.piano, short: names.pianoShort } }
      : {}),
  }
  const labels = pageLabels(named, fullLayout(music.layout).staffNames)
  const pagesOf = (staves: readonly StaffId[]) =>
    pageGraphics(score, {
      page: pageSetup(music.layout),
      staves,
      title: names.title,
      credits: names.credits,
      labels,
    })
  const file = fileTitle(names.title)
  if (format === 'parts') {
    const parts = await Promise.all(
      partsOf(score, names.staffNames).map(async (staves) => {
        const [first] = staves
        const name =
          first === undefined || !isSingleStaff(first)
            ? names.piano
            : (names.staffNames[staffPlace(first)] ?? names.piano)
        return {
          name: `${fileTitle(names.files.part(names.title, name))}.pdf`,
          data: writePdf(await Promise.all((await pagesOf(staves)).map(pdfPage))),
        }
      }),
    )
    downloadFile(writeZip(parts), `${fileTitle(names.files.parts(names.title))}.zip`, ZIP_TYPE)
    return
  }
  const pages = await pagesOf(score.staves)
  if (format === 'twoUp' || format === 'booklet') {
    const name = `${fileTitle((format === 'booklet' ? names.files.booklet : names.files.twoUp)(names.title))}.pdf`
    downloadFile(writePdf(await sheetsOf(pages, format === 'booklet')), name, PDF_TYPE)
    return
  }
  if (format === 'pdf') {
    downloadFile(writePdf(await Promise.all(pages.map(pdfPage))), `${file}.pdf`, PDF_TYPE)
    return
  }
  const encoder = new TextEncoder()
  const files =
    format === 'svg'
      ? pages.map((svg) => encoder.encode(svg))
      : await Promise.all(pages.map(pagePng))
  const [only] = files
  if (files.length === 1 && only !== undefined)
    downloadFile(only, `${file}.${format}`, format === 'svg' ? SVG_TYPE : PNG_TYPE)
  else
    downloadFile(
      writeZip(files.map((data, at) => ({ name: `${file}-${at + 1}.${format}`, data }))),
      `${file}.zip`,
      ZIP_TYPE,
    )
}
