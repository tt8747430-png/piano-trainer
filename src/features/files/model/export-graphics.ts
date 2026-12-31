import { withCapo } from '@piano/music/arrangement'
import {
  barsOf,
  flowCasts,
  focusFlow,
  hasFlows,
  layoutOf,
  movementTitle,
  musicOfBars,
  notationLayoutOf,
  partRef,
  playersOf,
  readDraft,
  systemStarts,
  type BarSpan,
  type LayoutRef,
  type PieceMusic,
  ownStavesOf,
  staffNamingOf,
  sungName,
  type LayoutWords,
} from '@/entities/piece'
import { downloadFile, FILE_FORMATS, fileNamed, fileTitle } from '@/shared/lib'
import {
  isSingleStaff,
  type Score,
  type NotationLayout,
  type PrintedName,
  type SingleStaff,
  namedStaves,
  notate,
  pageLabels,
  shortStaffName,
  staffPlace,
  type HeadCredits,
  type StaffLabels,
  type TimedMusic,
} from '@piano/music/notation'
import { writePdf, type PdfPage } from '@/shared/lib/pdf'
import { writeZip } from '@/shared/lib/zip'
import type { ScoreCreditLines } from '@piano/ui/music'
import { pageGraphics } from '@piano/ui/score'
import { draftMusic } from './draft-music'
import { pageSetup } from './page-setup'

const DOTS_PER_MM = 300 / 25.4
const POINTS_PER_MM = 72 / 25.4
const JPEG_QUALITY = 0.92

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

export interface GraphicsNames {
  readonly title: string
  readonly staffNames: readonly (string | undefined)[]
  readonly staffTitle: (name: string | undefined, place: number) => string
  readonly piano: string
  readonly pianoShort: string
  readonly credits: HeadCredits
  readonly bareCredits?: HeadCredits | undefined
  readonly files: GraphicsFileNames
  readonly words: LayoutWords
  readonly headingsOf: (music: PieceMusic) => readonly string[]
  readonly shown: ShownOnPage
}

interface ShownOnPage {
  readonly chordSymbols: boolean
  readonly lyrics: boolean
  readonly fingers: boolean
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
  const url = URL.createObjectURL(new Blob([svg], { type: FILE_FORMATS.svg.type }))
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

const pagePng = async (svg: string) => canvasBytes(await pageCanvas(svg), FILE_FORMATS.png.type)

const TRIM_MARGIN_MM = 3
const WHITE = 255
const CHANNELS = 4

function inkedBox({ data, width, height }: ImageData) {
  const box = { left: width, top: height, right: -1, bottom: -1 }
  for (let y = 0; y < height; y += 1)
    for (let x = 0; x < width; x += 1) {
      const at = (y * width + x) * CHANNELS
      if (data[at] === WHITE && data[at + 1] === WHITE && data[at + 2] === WHITE) continue
      box.left = Math.min(box.left, x)
      box.right = Math.max(box.right, x)
      box.top = Math.min(box.top, y)
      box.bottom = y
    }
  return box
}

function trimmed(page: HTMLCanvasElement): HTMLCanvasElement {
  const ink = page.getContext('2d')?.getImageData(0, 0, page.width, page.height)
  const { left, top, right, bottom } = ink
    ? inkedBox(ink)
    : { left: 0, top: 0, right: -1, bottom: -1 }
  if (right < left) return page
  const margin = Math.round(TRIM_MARGIN_MM * DOTS_PER_MM)
  const canvas = document.createElement('canvas')
  canvas.width = right - left + 1 + margin * 2
  canvas.height = bottom - top + 1 + margin * 2
  const paint = canvas.getContext('2d')
  if (!paint) throw new Error('No canvas to draw the bars on')
  paint.fillStyle = '#ffffff'
  paint.fillRect(0, 0, canvas.width, canvas.height)
  paint.drawImage(page, margin - left, margin - top)
  return canvas
}

const barsPng = async (svg: string) =>
  canvasBytes(trimmed(await pageCanvas(svg)), FILE_FORMATS.png.type)

async function pdfPage(svg: string): Promise<PdfPage> {
  const canvas = await pageCanvas(svg)
  return {
    jpeg: await canvasBytes(canvas, FILE_FORMATS.jpeg.type, JPEG_QUALITY),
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
    jpeg: await canvasBytes(canvas, FILE_FORMATS.jpeg.type, JPEG_QUALITY),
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

export const instrumentCount = (names: readonly (string | undefined)[], piano: boolean): number =>
  names.filter((name, at) => at === 0 || name === undefined || name !== names[at - 1]).length +
  (piano ? 1 : 0)

function labelsOf(
  score: Score,
  names: GraphicsNames,
  { pianoName, voices }: NotationLayout,
): StaffLabels {
  if (score.plain) return {}
  const nameOf = (staff: SingleStaff) => names.staffNames[staffPlace(staff)]
  const printed = (staff: SingleStaff): PrintedName => {
    const others = score.condensed?.[staff]
    const texts = others
      ? [staff, ...others].map(nameOf).filter((text) => text !== undefined)
      : [sungName(nameOf(staff), voices?.[staff])].filter((text) => text !== undefined)
    return texts.length === 0
      ? { text: names.staffTitle(undefined, staffPlace(staff)), placeholder: true }
      : {
          text: texts.join(', '),
          short: texts.map((text) => shortStaffName(text) ?? text).join(', '),
        }
  }
  return {
    ...Object.fromEntries(
      namedStaves(score)
        .filter(isSingleStaff)
        .map((staff) => [staff, printed(staff)]),
    ),
    ...(score.staves.some((staff) => !isSingleStaff(staff))
      ? {
          piano:
            pianoName === undefined
              ? { text: names.piano, short: names.pianoShort }
              : { text: pianoName, short: shortStaffName(pianoName) },
        }
      : {}),
  }
}

const withoutLyrics = (music: TimedMusic): TimedMusic => ({
  ...music,
  notes: music.notes.map(({ lyrics: _hidden, ...note }) => note),
})

interface FlowHead {
  readonly title: string
  readonly subtitles: readonly string[]
  readonly credits?: HeadCredits | undefined
  readonly bareCredits?: HeadCredits | undefined
  readonly copyright?: string | undefined
  readonly firstPage: number
  readonly excerpt?: { readonly heading: boolean; readonly tempo: boolean }
}

const withoutOpening = (
  music: TimedMusic,
  { heading, tempo }: NonNullable<FlowHead['excerpt']>,
): TimedMusic => {
  const { tempoText, tempoUnit, tempoTo, bars, ...rest } = music
  return {
    ...rest,
    ...(tempo
      ? {
          ...(tempoText ? { tempoText } : {}),
          ...(tempoUnit ? { tempoUnit } : {}),
          ...(tempoTo ? { tempoTo } : {}),
        }
      : {}),
    bars: bars.map((bar, at) => {
      if (at > 0) return bar
      const { heading: said, tempo: beats, ...marks } = bar
      return {
        ...marks,
        ...(heading && said ? { heading: said } : {}),
        ...(tempo && beats ? { tempo: beats } : {}),
      }
    }),
  }
}

async function flowPages(
  music: PieceMusic,
  names: GraphicsNames,
  ref: LayoutRef,
  head: FlowHead,
  above?: string,
): Promise<string[]> {
  const draft = readDraft(music)
  const layout = layoutOf(music, ref)
  const { shown } = names
  const { chordDiagrams, capo, capoPlace } = layout.full
  const sounding = draftMusic(draft, names.headingsOf(music))
  const whole = {
    ...sounding,
    chords: withCapo(
      sounding.chords,
      sounding,
      capo > 0 ? { fret: capo, place: capoPlace } : undefined,
    ),
  }
  const written = head.excerpt ? withoutOpening(whole, head.excerpt) : whole
  const notation = notationLayoutOf(layout, names.words)
  const score = notate(shown.lyrics ? written : withoutLyrics(written), notation)
  const labels = labelsOf(score, names, notation)
  return pageGraphics(
    score,
    {
      page: pageSetup(layout.format, music.notation, layout.kind, music.styles),
      staves: score.staves,
      title: head.title,
      subtitles: head.subtitles,
      credits: head.credits,
      bareCredits: head.bareCredits,
      copyright: head.copyright,
      pages: head.excerpt ? undefined : layout.full.pages,
      frameBreaks: !head.excerpt && layout.kind !== 'part',
      systemBreaks: systemStarts(draft, layout.full.barsPerSystem),
      labels: pageLabels(labels, staffNamingOf(layout.format, Object.keys(labels).length)),
      firstPage: head.firstPage,
      excerpt: head.excerpt !== undefined,
      chordSymbols: shown.chordSymbols,
      chordDiagrams: {
        above: chordDiagrams === 'above' || chordDiagrams === 'both',
        list: chordDiagrams === 'list' || chordDiagrams === 'both',
      },
      fingers: shown.fingers,
    },
    above,
  )
}

export const bareCredits = ({ composer, lyricist, arranger }: ScoreCreditLines = {}):
  HeadCredits | undefined =>
  composer || lyricist || arranger
    ? {
        words: lyricist ? [lyricist] : [],
        music: composer ? [composer] : [],
        arranger: arranger ?? '',
      }
    : undefined

const linesOf = (...lines: readonly (string | undefined)[]): string[] =>
  lines.filter((line) => line !== undefined)

export async function laidOutPages(
  music: PieceMusic,
  names: GraphicsNames,
  ref: LayoutRef,
): Promise<string[]> {
  const opening: FlowHead = {
    title: names.title,
    subtitles: linesOf(music.header?.subtitle, movementTitle(music, ref)),
    credits: names.credits,
    bareCredits: names.bareCredits,
    copyright: music.header?.copyright,
    firstPage: 1,
  }
  if (!hasFlows(music)) return flowPages(music, names, ref, opening)
  const { format } = layoutOf(music, ref)
  const shown = flowCasts(music).filter(
    (cast) => format?.flows === undefined || format.flows.includes(cast.id),
  )
  const pages: string[] = []
  for (const [at, cast] of shown.entries()) {
    const flow = focusFlow(music, cast.id)
    const heading = movementTitle(flow, ref)
    const above = at > 0 && format?.flowBreak === 'none' ? pages.at(-1) : undefined
    const drawn = await flowPages(
      flow,
      names,
      ref,
      at === 0
        ? {
            ...opening,
            subtitles: linesOf(flow.header?.subtitle, heading),
            copyright: flow.header?.copyright,
          }
        : {
            title: '',
            subtitles: linesOf(heading, flow.header?.subtitle),
            credits: bareCredits(flow.header),
            bareCredits: bareCredits(flow.header),
            firstPage: pages.length + 1,
          },
      above,
    )
    if (above !== undefined) pages.pop()
    pages.push(...drawn)
  }
  return pages
}

export function barPages(
  music: PieceMusic,
  names: GraphicsNames,
  ref: LayoutRef,
  bars: BarSpan,
): Promise<string[]> {
  const placed = barsOf(readDraft(music))
  const first = placed[bars.from]
  const before = placed[bars.from - 1]
  return flowPages(musicOfBars(music, bars), names, ref, {
    title: '',
    subtitles: [],
    firstPage: 1,
    excerpt: {
      heading: first?.section !== before?.section,
      tempo:
        before === undefined ||
        (first?.bar.tempoChanges ?? []).some((change) => (change.at ?? 0) === 0),
    },
  })
}

export function partTitles(
  music: PieceMusic,
  names: Pick<GraphicsNames, 'staffNames' | 'staffTitle' | 'piano' | 'words'>,
): string[] {
  const titles = playersOf(music).map((player) => {
    if (player.name !== undefined) return names.words.name(player.name)
    const [first] = ownStavesOf(player)
    if (first === undefined || !isSingleStaff(first)) return names.piano
    const place = staffPlace(first)
    return names.staffTitle(names.staffNames[place], place)
  })
  return titles.map((title, at) => {
    const before = titles.slice(0, at).filter((each) => each === title).length
    return before === 0 ? title : `${title} ${before + 1}`
  })
}

export async function exportGraphics(
  music: PieceMusic,
  names: GraphicsNames,
  format: GraphicsFormat,
  ref: LayoutRef = 'score',
): Promise<void> {
  const file = fileTitle(names.title)
  if (format === 'parts') {
    const titles = partTitles(music, names)
    const parts = await Promise.all(
      playersOf(music).map(async (player, at) => {
        const pages = await laidOutPages(music, names, partRef(player.id))
        return {
          name: fileNamed(
            fileTitle(names.files.part(names.title, titles[at] ?? names.piano)),
            FILE_FORMATS.pdf,
          ),
          data: writePdf(await Promise.all(pages.map(pdfPage))),
        }
      }),
    )
    downloadFile(await writeZip(parts), fileTitle(names.files.parts(names.title)), FILE_FORMATS.zip)
    return
  }
  const pages = await laidOutPages(music, names, ref)
  if (format === 'twoUp' || format === 'booklet') {
    const name = fileTitle(
      (format === 'booklet' ? names.files.booklet : names.files.twoUp)(names.title),
    )
    downloadFile(writePdf(await sheetsOf(pages, format === 'booklet')), name, FILE_FORMATS.pdf)
    return
  }
  if (format === 'pdf') {
    downloadFile(writePdf(await Promise.all(pages.map(pdfPage))), file, FILE_FORMATS.pdf)
    return
  }
  const encoder = new TextEncoder()
  await downloadPictures(
    format === 'svg'
      ? pages.map((svg) => encoder.encode(svg))
      : await Promise.all(pages.map(pagePng)),
    file,
    FILE_FORMATS[format],
  )
}

export async function exportBars(
  music: PieceMusic,
  names: GraphicsNames,
  bars: BarSpan,
  ref: LayoutRef = 'score',
): Promise<void> {
  const pages = await barPages(music, names, ref, bars)
  await downloadPictures(
    await Promise.all(pages.map(barsPng)),
    fileTitle(names.title),
    FILE_FORMATS.png,
  )
}

async function downloadPictures(
  files: readonly Uint8Array<ArrayBuffer>[],
  file: string,
  picture: (typeof FILE_FORMATS)['png' | 'svg'],
): Promise<void> {
  const [only] = files
  if (files.length === 1 && only !== undefined) downloadFile(only, file, picture)
  else
    downloadFile(
      await writeZip(
        files.map((data, at) => ({ name: fileNamed(`${file}-${at + 1}`, picture), data })),
      ),
      file,
      FILE_FORMATS.zip,
    )
}
