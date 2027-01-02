import type { StaffNote } from '@piano/music/arrangement'
import { readDraft, writeDraft, type Draft } from './draft'
import { flowMusicOf, songMusicOf } from './flows'
import { parseStaff } from './parse-staff'
import { playersOf } from './players'
import { playersRecast } from './recast-layouts'
import type { VoicePlaceOf } from './restaff'
import type { Flow, FlowCast, FlowMusic, PlayerId } from './types'

const otherMovements = ({ flow }: Draft): readonly Flow[] => [
  ...(flow?.before ?? []),
  ...(flow?.after ?? []),
]

export const notesElsewhere = (draft: Draft, place: number): readonly (readonly StaffNote[])[] =>
  otherMovements(draft).map(({ music }) =>
    parseStaff({ id: 'movement', kind: 'song', title: '', ...music }, place),
  )

export const isUsedElsewhere = (draft: Draft, place: number): boolean =>
  notesElsewhere(draft, place).some((notes) => notes.length > 0) ||
  otherMovements(draft).some(({ music }) => (music.staves?.[place]?.extra?.bars.length ?? 0) > 0)

export function playingThroughout(draft: Draft, id: PlayerId): Draft {
  const { flow } = draft
  if (!flow) return draft
  const joined = <Cast extends FlowCast>(cast: Cast): Cast =>
    cast.players ? { ...cast, players: [...cast.players, id] } : cast
  return {
    ...draft,
    flow: { ...joined(flow), before: flow.before.map(joined), after: flow.after.map(joined) },
  }
}

function musicRestaffed(
  before: Draft,
  after: Draft,
  music: FlowMusic,
  restaff: (movement: Draft) => Draft,
): FlowMusic {
  const movement = restaff(readDraft({ ...songMusicOf(before), ...music }))
  const { staves, lyrics, words } = writeDraft({ ...movement, lyricsOn: after.lyricsOn })
  const { staves: _staves, lyrics: _lyrics, words: _words, ...kept } = music
  return flowMusicOf({
    ...kept,
    ...(staves ? { staves } : {}),
    ...(lyrics ? { lyrics } : {}),
    ...(words ? { words } : {}),
  })
}

export function movementsRestaffed(
  before: Draft,
  after: Draft,
  voicePlaceOf: VoicePlaceOf,
  restaff: (movement: Draft) => Draft,
): Draft {
  const { flow } = after
  if (!flow) return after
  const everyone = playersOf(after).map((player) => player.id)
  const recast = playersRecast(before, after, voicePlaceOf)
  const castOf = ({ players }: FlowCast): Pick<FlowCast, 'players'> => {
    const now = new Set(players && recast(players))
    const playing = everyone.filter((id) => now.has(id))
    return playing.length === 0 || playing.length === everyone.length ? {} : { players: playing }
  }
  const restaffedFlow = (each: Flow): Flow => {
    const { players: _players, ...rest } = each
    return {
      ...rest,
      ...castOf(each),
      music: musicRestaffed(before, after, each.music, restaff),
    }
  }
  const { players: _players, ...shown } = flow
  return {
    ...after,
    flow: {
      ...shown,
      ...castOf(flow),
      before: flow.before.map(restaffedFlow),
      after: flow.after.map(restaffedFlow),
    },
  }
}
