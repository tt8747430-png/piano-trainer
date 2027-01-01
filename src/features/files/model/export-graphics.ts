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
import { inTurn } from './in-turn'
import { pageSetup } from './page-setup'
import { fitted, pagesOnSheets, sheetFor } from './sheet-layout'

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

interface PageSize {
  readonly width: number
  readonly height: number
}

const sizeOf = (svg: string): PageSize => ({
  width: millimetres(svg, 'width'),
  height: millimetres(svg, 'height'),
})

interface Paper {
  readonly canvas: HTMLCanvasElement
  readonly paint: CanvasRenderingContext2D
}

function blankPaper({ width, height }: PageSize): Paper {
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(width)
  canvas.height = Math.round(height)
  const paint = canvas.getContext('2d')
  if (!paint) throw new Error('No canvas to draw the page on')
  paint.fillStyle = '#ffffff'
  paint.fillRect(0, 0, canvas.width, canvas.height)
  return { canvas, paint }
}

function emptied(canvas: HTMLCanvasElement): void {
  canvas.width = 0
  canvas.height = 0
}

async function pageImage(svg: string): Promise<HTMLImageElement> {
  const page = new Image()
  const url = URL.createObjectURL(new Blob([svg], { type: FILE_FORMATS.svg.type }))
  try {
    page.src = url
    await page.decode()
    return page
  } finally {
    URL.revokeObjectURL(url)
  }
}

async function pageCanvas(svg: string): Promise<HTMLCanvasElement> {
  const page = await pageImage(svg)
  const { width, height } = sizeOf(svg)
  const { canvas, paint } = blankPaper({
    width: width * DOTS_PER_MM || page.naturalWidth,
    height: height * DOTS_PER_MM || page.naturalHeight,
  })
  paint.drawImage(page, 0, 0, canvas.width, canvas.height)
  return canvas
}

async function imageOf(
  canvas: HTMLCanvasElement,
  type: string,
  quality?: number,
): Promise<Uint8Array<ArrayBuffer>> {
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, type, quality))
  emptied(canvas)
  if (!blob) throw new Error('The page could not be made an image')
  return new Uint8Array(await blob.arrayBuffer())
}

const pagePng = async (svg: string) => imageOf(await pageCanvas(svg), FILE_FORMATS.png.type)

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
  const { canvas, paint } = blankPaper({
    width: right - left + 1 + margin * 2,
    height: bottom - top + 1 + margin * 2,
  })
  paint.drawImage(page, margin - left, margin - top)
  emptied(page)
  return canvas
}

const barsPng = async (svg: string) =>
  imageOf(trimmed(await pageCanvas(svg)), FILE_FORMATS.png.type)

async function pdfPage(canvas: HTMLCanvasElement, { width, height }: PageSize): Promise<PdfPage> {
  const pixels = { width: canvas.width, height: canvas.height }
  return {
    jpeg: await imageOf(canvas, FILE_FORMATS.jpeg.type, JPEG_QUALITY),
    pixels,
    points: { width: width * POINTS_PER_MM, height: height * POINTS_PER_MM },
  }
}

const pdfOf = async (pages: readonly string[]) =>
  writePdf(await inTurn(pages, async (svg) => pdfPage(await pageCanvas(svg), sizeOf(svg))))

async function pdfOfSheets(pages: readonly string[], booklet: boolean) {
  const sheet = sheetFor(sizeOf(pages[0] ?? ''), booklet)
  const sheets = await inTurn(pagesOnSheets(pages.length, booklet), async (pair) => {
    const { canvas, paint } = blankPaper({
      width: sheet.width * DOTS_PER_MM,
      height: sheet.height * DOTS_PER_MM,
    })
    for (const [side, half] of sheet.halves.entries()) {
      const svg = pages[pair[side] ?? -1]
      if (svg === undefined) continue
      const { x, y, width, height } = fitted(sizeOf(svg), half)
      paint.drawImage(
        await pageImage(svg),
        x * DOTS_PER_MM,
        y * DOTS_PER_MM,
        width * DOTS_PER_MM,
        height * DOTS_PER_MM,
      )
    }
    return pdfPage(canvas, sheet)
  })
  return writePdf(sheets)
}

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
      page: pageSetup(layout.format, music.notation, music.styles),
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
  const inFile = (title: string) => fileTitle(title).toLowerCase()
  const taken = new Set(titles.map(inFile))
  return titles.map((title, at) => {
    if (titles.findIndex((each) => inFile(each) === inFile(title)) === at) return title
    let number = 2
    while (taken.has(inFile(`${title} ${number}`))) number += 1
    const own = `${title} ${number}`
    taken.add(inFile(own))
    return own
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
    const parts = await inTurn(playersOf(music), async (player, at) => ({
      name: fileNamed(
        fileTitle(names.files.part(names.title, titles[at] ?? names.piano)),
        FILE_FORMATS.pdf,
      ),
      data: await pdfOf(await laidOutPages(music, names, partRef(player.id))),
    }))
    downloadFile(await writeZip(parts), fileTitle(names.files.parts(names.title)), FILE_FORMATS.zip)
    return
  }
  const pages = await laidOutPages(music, names, ref)
  if (format === 'twoUp' || format === 'booklet') {
    const name = fileTitle(
      (format === 'booklet' ? names.files.booklet : names.files.twoUp)(names.title),
    )
    downloadFile(await pdfOfSheets(pages, format === 'booklet'), name, FILE_FORMATS.pdf)
    return
  }
  if (format === 'pdf') {
    downloadFile(await pdfOf(pages), file, FILE_FORMATS.pdf)
    return
  }
  const encoder = new TextEncoder()
  await downloadPictures(
    format === 'svg' ? pages.map((svg) => encoder.encode(svg)) : await inTurn(pages, pagePng),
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
  await downloadPictures(await inTurn(pages, barsPng), fileTitle(names.title), FILE_FORMATS.png)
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
