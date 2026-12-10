import { fullLayout, type PieceMusic } from '@/entities/piece'
import { readDraft } from '@/features/score-editor'
import { downloadFile, fileTitle } from '@/shared/lib'
import {
  isSingleStaff,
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

export const GRAPHICS_FORMATS = ['pdf', 'svg', 'png'] as const
export type GraphicsFormat = (typeof GRAPHICS_FORMATS)[number]
export const GRAPHICS_WORDS = {
  pdf: 'pdf',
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
  const pages = await pageGraphics(score, {
    page: pageSetup(music.layout),
    staves: score.staves,
    title: names.title,
    credits: names.credits,
    labels: pageLabels(named, fullLayout(music.layout).staffNames),
  })
  const file = fileTitle(names.title)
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
