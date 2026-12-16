import {
  fullLayout,
  notationStyleOf,
  pageMm,
  type LayoutFormat,
  type PieceMusic,
  barsOf,
  readDraft,
} from '@/entities/piece'
import { scoreToMusicXml } from '@/shared/lib/musicxml'
import { notate } from '@/shared/lib/notation'
import { songFileData, writeSongFileData } from './app-data'
import { draftMusic } from './draft-music'

export interface SongFileNames {
  readonly title: string
  readonly composer?: string
  readonly lyricist?: string
  readonly arranger?: string
  readonly translator?: string
  readonly rights?: string
  readonly source?: string
  readonly headings: readonly string[]
  readonly staffNames: readonly (string | undefined)[]
  readonly piano: string
}

function pageOf(layout: LayoutFormat) {
  const { margins, staffSize } = fullLayout(layout)
  const cm = (value: number) => value * 10
  return {
    ...pageMm(layout),
    margins: {
      top: cm(margins.top),
      bottom: cm(margins.bottom),
      left: cm(margins.left),
      right: cm(margins.right),
    },
    staffMm: staffSize,
  }
}

const SOFTWARE = 'Piano Trainer'

export function musicXmlOf(music: PieceMusic, names: SongFileNames): string {
  const draft = readDraft(music)
  const placed = barsOf(draft)
  const firstBar = (section: number) => placed.findIndex((bar) => bar.section === section)
  const lineStarts = placed
    .filter(
      (bar, index) =>
        index > 0 &&
        (bar.line !== placed[index - 1]?.line || bar.section !== placed[index - 1]?.section),
    )
    .map((bar) => bar.index)
  return scoreToMusicXml(notate(draftMusic(draft)), {
    title: names.title,
    ...(names.composer ? { composer: names.composer } : {}),
    ...(names.lyricist ? { lyricist: names.lyricist } : {}),
    ...(names.arranger ? { arranger: names.arranger } : {}),
    ...(names.translator ? { translator: names.translator } : {}),
    ...(names.rights ? { rights: names.rights } : {}),
    ...(names.source ? { source: names.source } : {}),
    staffNames: names.staffNames,
    pianoName: names.piano,
    pianoHidden: draft.leadSheet,
    style: notationStyleOf(music.notation, music.layouts?.score),
    headings: (draft.sections.length < 2 ? [] : draft.sections)
      .map((_, section) => ({
        measure: firstBar(section),
        text: names.headings[section] ?? '',
      }))
      .filter((heading) => heading.text !== '' && heading.measure >= 0),
    lineStarts,
    appData: writeSongFileData(songFileData(draft)),
    software: SOFTWARE,
    ...(music.layouts?.score ? { page: pageOf(music.layouts.score) } : {}),
  })
}
