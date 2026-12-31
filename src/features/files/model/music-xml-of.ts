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
  instrumentStaves,
  type PlayerInstrument,
  type LayoutWords,
  type Player,
} from '@/entities/piece'
import { scoreToMusicXml } from '@/shared/lib/musicxml'
import {
  instrumentsPlaying,
  isSingleStaff,
  notate,
  staffPlace,
  type StaffId,
  type SwitchingPlayer,
  type TimedMusic,
} from '@piano/music/notation'
import { songFileData, writeSongFileData } from './app-data'
import { draftMusic } from './draft-music'

export interface SongFileNames {
  readonly title: string
  readonly movement?: string
  readonly subtitle?: string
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
  readonly words?: LayoutWords
}

function pageOf(layout: LayoutFormat | undefined, kind: LayoutKind) {
  const { margins, staffSize, systemDividers } = fullLayout(layout, kind)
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
    dividers: systemDividers,
  }
}

const PROGRAMS: Readonly<Partial<Record<PlayerInstrument['instrument'], number>>> = {
  piano: 1,
  organ: 20,
  voice: 54,
}

function partsOf(
  music: PieceMusic,
  names: SongFileNames,
  layout: ResolvedLayout,
  timed: TimedMusic,
  switching: readonly SwitchingPlayer[],
) {
  const players = layout.players
  const nameOf = (staves: readonly StaffId[]) => {
    const [first] = staves
    return first !== undefined && isSingleStaff(first)
      ? (names.staffNames[staffPlace(first)] ?? '')
      : names.piano
  }
  const partsOfPlayer = (player: Player) => {
    const staves = playerStaves(player)
    if (player.instruments.length < 2) return [{ staves, name: nameOf(staves) }]
    const [opening] = player.instruments[0]?.staves ?? []
    const switched = switching.find((each) => each.instruments[0]?.staves[0] === opening)
    const playing = switched ? instrumentsPlaying(timed, switched) : null
    if (!switched || !playing)
      return player.instruments.map((instrument) => ({
        staves: instrumentStaves(instrument),
        name: nameOf(instrumentStaves(instrument)),
      }))
    const instruments = switched.instruments.map((each, at) => {
      const known = player.instruments[at]
      const program = known && PROGRAMS[known.instrument]
      return {
        name: each.name,
        change: each.warning,
        ...(program === undefined ? {} : { program }),
      }
    })
    return [{ staves, name: nameOf(staves), doubling: { instruments, playing } }]
  }
  const byPlayer = players.map(partsOfPlayer)
  const firstPart = (at: number) =>
    byPlayer.slice(0, at).reduce((sum, each) => sum + each.length, 0)
  const parts = byPlayer.flat()
  const groups = groupsOf(music).flatMap((group) => {
    const at = group.players.map((id) => players.findIndex((player) => player.id === id))
    const from = Math.min(...at)
    const to = Math.max(...at)
    return at.length >= 2 && from >= 0 && to - from + 1 === at.length
      ? [{ from: firstPart(from), to: firstPart(to + 1) - 1 }]
      : []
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
  const systemStarts = placed
    .filter(
      (bar, index) =>
        index > 0 &&
        (bar.system !== placed[index - 1]?.system || bar.section !== placed[index - 1]?.section),
    )
    .map((bar) => bar.index)
  const timed = draftMusic(draft)
  const named = notationLayoutOf(layout, names.words)
  const switching = named.switching ?? []
  const piano = named.pianoName ?? names.piano
  const score = notate(timed, {
    ...notationLayoutOf(layout),
    multiRests: false,
    condensed: [],
    switching,
    ...(named.cues ? { cues: named.cues } : {}),
  })
  return scoreToMusicXml(score, {
    ...partsOf(music, { ...names, piano }, layout, timed, switching),
    title: names.title,
    ...(names.movement ? { movement: names.movement } : {}),
    ...(names.subtitle ? { subtitle: names.subtitle } : {}),
    ...(names.opus ? { opus: names.opus } : {}),
    ...(names.composer ? { composer: names.composer } : {}),
    ...(names.lyricist ? { lyricist: names.lyricist } : {}),
    ...(names.arranger ? { arranger: names.arranger } : {}),
    ...(names.translator ? { translator: names.translator } : {}),
    ...(names.rights ? { rights: names.rights } : {}),
    ...(names.source ? { source: names.source } : {}),
    staffNames: names.staffNames,
    pianoName: piano,
    pianoHidden: draft.leadSheet,
    tempoLook: fullLayout(format).tempoLook,
    style: notationStyleOf(music.notation, format),
    styles: [music.styles, format?.styles],
    headings: (draft.sections.length < 2 ? [] : draft.sections)
      .map((_, section) => ({
        measure: firstBar(section),
        text: names.headings[section] ?? '',
      }))
      .filter((heading) => heading.text !== '' && heading.measure >= 0),
    systemStarts,
    appData: writeSongFileData(songFileData(draft)),
    page: pageOf(format, layout.kind),
  })
}
