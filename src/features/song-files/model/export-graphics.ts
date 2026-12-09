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
import { writeZip } from '@/shared/lib/zip'
import { pageGraphics } from '@/shared/ui/score'
import { draftMusic } from './draft-music'
import { pageSetup } from './page-setup'

const SVG_TYPE = 'image/svg+xml'
const PNG_TYPE = 'image/png'
const DOTS_PER_MM = 300 / 25.4

export const GRAPHICS_FORMATS = ['svg', 'png'] as const
export type GraphicsFormat = (typeof GRAPHICS_FORMATS)[number]
const ZIP_TYPE = 'application/zip'

export interface GraphicsNames {
  readonly title: string
  readonly staffNames: readonly (string | undefined)[]
  readonly piano: string
  readonly pianoShort: string
  readonly credits: HeadCredits
}

async function pagePng(svg: string): Promise<Uint8Array<ArrayBuffer>> {
  const page = new Image()
  const url = URL.createObjectURL(new Blob([svg], { type: SVG_TYPE }))
  try {
    page.src = url
    await page.decode()
    const size = (side: string) =>
      Math.round(Number.parseFloat(side.match(/([\d.]+)mm/)?.[1] ?? '0') * DOTS_PER_MM)
    const [width = '', height = ''] = [
      svg.match(/\swidth="([^"]+)"/)?.[1],
      svg.match(/\sheight="([^"]+)"/)?.[1],
    ]
    const canvas = document.createElement('canvas')
    canvas.width = size(width) || page.naturalWidth
    canvas.height = size(height) || page.naturalHeight
    const paint = canvas.getContext('2d')
    if (!paint) throw new Error('No canvas to draw the page on')
    paint.fillStyle = '#ffffff'
    paint.fillRect(0, 0, canvas.width, canvas.height)
    paint.drawImage(page, 0, 0, canvas.width, canvas.height)
    const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, PNG_TYPE))
    if (!blob) throw new Error('The page could not be made an image')
    return new Uint8Array(await blob.arrayBuffer())
  } finally {
    URL.revokeObjectURL(url)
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
  const encoder = new TextEncoder()
  const files =
    format === 'svg'
      ? pages.map((svg) => encoder.encode(svg))
      : await Promise.all(pages.map(pagePng))
  const file = fileTitle(names.title)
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
