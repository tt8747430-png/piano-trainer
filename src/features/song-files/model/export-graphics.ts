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
const ZIP_TYPE = 'application/zip'

export interface GraphicsNames {
  readonly title: string
  readonly staffNames: readonly (string | undefined)[]
  readonly piano: string
  readonly pianoShort: string
  readonly credits: HeadCredits
}

export async function exportGraphics(music: PieceMusic, names: GraphicsNames): Promise<void> {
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
  const file = fileTitle(names.title)
  const [only] = pages
  if (pages.length === 1 && only !== undefined)
    downloadFile(encoder.encode(only), `${file}.svg`, SVG_TYPE)
  else
    downloadFile(
      writeZip(
        pages.map((svg, at) => ({ name: `${file}-${at + 1}.svg`, data: encoder.encode(svg) })),
      ),
      `${file}.zip`,
      ZIP_TYPE,
    )
}
