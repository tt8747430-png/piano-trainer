import { useMemo } from 'react'
import { Piano } from '@/features/playback'
import { PlayerArea, TapPad, type PracticePlayer, type PracticeView } from '@/widgets/player'
import { TICKS_PER_BEAT, type Midi } from '@piano/music'
import type { Performance } from '@piano/music/arrangement'
import { LANDSCAPE_PHONE, LAPTOP, useMediaQuery } from '@piano/ui/lib'
import type { KeyMark } from '@piano/ui/music'
import { useChordKeys } from '../model/use-chord-keys'
import { useShownMusic } from '../model/use-shown-music'

const KEYS_PX = { phone: 164, side: 96, laptop: 217 } as const

const NO_MARKS: ReadonlyMap<Midi, KeyMark> = new Map()
const OTHER_HAND = { both: undefined, rh: 'lh', lh: 'rh' } as const

export function PlayerKeys({
  player,
  view,
  performance,
  unaided,
  fromMemory,
}: {
  player: PracticePlayer
  view: PracticeView
  performance: Performance
  unaided: boolean
  fromMemory: boolean
}) {
  const { practice, marks: asked, pedalKeys } = player
  const { playing } = practice.state
  const laptop = useMediaQuery(LAPTOP)
  const side = useMediaQuery(LANDSCAPE_PHONE)
  const height = KEYS_PX[laptop ? 'laptop' : side ? 'side' : 'phone']
  const { shown } = useShownMusic(performance)
  const chordKeys = useChordKeys(
    performance,
    practice.state,
    shown !== 'sheet' && view.keys !== true,
  )
  const marks = useMemo(
    () =>
      (unaided ? NO_MARKS : chordKeys) ??
      (playing
        ? new Map<Midi, KeyMark>([
            ...[...pedalKeys].map((key) => [key, { tone: 'played', state: 'pedal' }] as const),
            ...asked,
          ])
        : asked),
    [unaided, chordKeys, playing, pedalKeys, asked],
  )
  const cursorTick = performance.beatGroups[practice.state.beatGroup]?.tick ?? 0
  const { clock } = practice
  const { shownTempo, practised } = player
  const learnersNotes = player.learners.notes
  const music = useMemo(
    () =>
      fromMemory
        ? undefined
        : {
            notes: learnersNotes,
            tick: () => clock?.() ?? cursorTick,
            perSecond: (shownTempo * TICKS_PER_BEAT) / 60,
            playing: clock !== null,
            resting: OTHER_HAND[practised],
          },
    [fromMemory, learnersNotes, clock, cursorTick, shownTempo, practised],
  )
  if (view.mode !== 'rhythm' && !player.keys) return null
  return (
    <PlayerArea area="keys" className="-mx-gutter line-t">
      {view.mode === 'rhythm' ? (
        <TapPad
          height={height}
          verdict={practice.rhythm?.last?.verdict ?? null}
          keysHint={laptop}
          onTap={(pageTime) => (playing ? practice.tap(pageTime, null) : practice.play())}
        />
      ) : (
        <Piano
          place="panel"
          height={height}
          range={player.range}
          marks={marks}
          wrong={player.wrong}
          music={music}
          onKeyPress={player.tapKey}
          typing="keys"
        />
      )}
    </PlayerArea>
  )
}
