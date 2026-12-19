import {
  fullLayout,
  notationStyleOf,
  pageMm,
  formatOf,
  groupsOf,
  layoutOf,
  notationLayoutOf,
  type LayoutFormat,
  type LayoutKind,
  type LayoutRef,
  type ResolvedLayout,
  type PieceMusic,
  barsOf,
  readDraft,
  playerStaves,
} from '@/entities/piece'
import { scoreToMusicXml } from '@/shared/lib/musicxml'
import { isSingleStaff, notate, staffPlace, type StaffId } from '@/shared/lib/notation'
import { songFileData, writeSongFileData } from './app-data'
import { draftMusic } from './draft-music'

export interface SongFileNames {
  readonly title: string
  readonly movement?: string
  readonly opus?: string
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

function pageOf(layout: LayoutFormat | undefined, kind: LayoutKind) {
  const { margins, staffSize } = fullLayout(layout, kind)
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

function partsOf(music: PieceMusic, names: SongFileNames, layout: ResolvedLayout) {
  const players = layout.players
  const nameOf = (staves: readonly StaffId[]) => {
    const [first] = staves
    return first !== undefined && isSingleStaff(first)
      ? (names.staffNames[staffPlace(first)] ?? '')
      : names.piano
  }
  const parts = players.map((player) => ({
    staves: playerStaves(player),
    name: nameOf(playerStaves(player)),
  }))
  const groups = groupsOf(music).flatMap((group) => {
    const at = group.players.map((id) => players.findIndex((player) => player.id === id))
    const from = Math.min(...at)
    const to = Math.max(...at)
    return at.length >= 2 && from >= 0 && to - from + 1 === at.length ? [{ from, to }] : []
  })
  return { parts, groups }
}

export function musicXmlOf(
  music: PieceMusic,
  names: SongFileNames,
  ref: LayoutRef = 'score',
): string {
  const draft = readDraft(music)
  const layout = layoutOf(music, ref)
  const format = formatOf(music.layouts, layout.ref)
  const placed = barsOf(draft)
  const firstBar = (section: number) => placed.findIndex((bar) => bar.section === section)
  const lineStarts = placed
    .filter(
      (bar, index) =>
        index > 0 &&
        (bar.line !== placed[index - 1]?.line || bar.section !== placed[index - 1]?.section),
    )
    .map((bar) => bar.index)
  const score = notate(draftMusic(draft), {
    ...notationLayoutOf(layout),
    multiRests: false,
    condensed: [],
  })
  return scoreToMusicXml(score, {
    ...partsOf(music, names, layout),
    title: names.title,
    ...(names.movement ? { movement: names.movement } : {}),
    ...(names.opus ? { opus: names.opus } : {}),
    ...(names.composer ? { composer: names.composer } : {}),
    ...(names.lyricist ? { lyricist: names.lyricist } : {}),
    ...(names.arranger ? { arranger: names.arranger } : {}),
    ...(names.translator ? { translator: names.translator } : {}),
    ...(names.rights ? { rights: names.rights } : {}),
    ...(names.source ? { source: names.source } : {}),
    staffNames: names.staffNames,
    pianoName: names.piano,
    pianoHidden: draft.leadSheet,
    style: notationStyleOf(music.notation, format),
    styles: [music.styles, format?.styles],
    headings: (draft.sections.length < 2 ? [] : draft.sections)
      .map((_, section) => ({
        measure: firstBar(section),
        text: names.headings[section] ?? '',
      }))
      .filter((heading) => heading.text !== '' && heading.measure >= 0),
    lineStarts,
    appData: writeSongFileData(songFileData(draft)),
    software: SOFTWARE,
    page: pageOf(format, layout.kind),
  })
}
