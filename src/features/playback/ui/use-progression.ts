import { useEffect, useEffectEvent, useMemo, useRef, useState } from 'react'
import { type ShownKeys } from '@piano/ui/music'
import { bothHands, type HandKeys, voiceProgression, type RowPosition } from '@piano/music'
import { chordSounds, walkSounds } from '@/shared/lib/schedule'
import { usePlayback, usePlayhead } from '@/shared/lib/services'
import type { RowChord } from '../model/chord-row'
import { ROW_TEMPO, rowOnsets } from '../model/example-sounds'
import { voicedShown } from '../model/marks'

export interface ProgressionPlayback {
  readonly chords: readonly RowChord[]
  readonly voiced: readonly HandKeys[]
  readonly playing: 'row' | number | null
  readonly sounding: number | null
  readonly looping: boolean
  onLoop(): void
  onPlay(): void
  onPlayChord(place: number): void
  onShow(shown: ShownKeys, place?: number): void
}

export function useProgression({
  chords,
  position,
  onShow,
  chooses = false,
}: {
  chords: readonly RowChord[]
  position?: RowPosition | undefined
  onShow: (shown: ShownKeys) => void
  chooses?: boolean
}): ProgressionPlayback {
  const playback = usePlayback<'row' | number>()
  const inversion = position?.inversion
  const nearest = position?.nearest
  const voiced = useMemo(
    () =>
      voiceProgression(
        chords.map(({ chord }) => chord),
        inversion === undefined || nearest === undefined ? undefined : { inversion, nearest },
      ),
    [chords, inversion, nearest],
  )
  const onsets = useMemo(() => rowOnsets(voiced.length), [voiced.length])
  const walking = usePlayhead(playback.playing === 'row' ? playback.handle : null, onsets)
  const [looping, setLooping] = useState(false)
  const [chosen, setChosen] = useState(0)
  const ended = useRef({ row: false, stopped: false })
  const rowSounds = () => walkSounds(voiced.map(bothHands), { arpeggio: false, tempo: ROW_TEMPO })
  const { playing, start } = playback
  useEffect(() => {
    const was = ended.current
    if (playing === 'row') was.row = true
    else if (playing === null && was.row && looping && !was.stopped)
      start('row', walkSounds(voiced.map(bothHands), { arpeggio: false, tempo: ROW_TEMPO }))
    else was.row = false
  }, [playing, looping, start, voiced])
  const showChord = useEffectEvent((place: number) => {
    const chord = chords[place]?.chord
    const hands = voiced[place]
    if (chord && hands) onShow(voicedShown(chord, hands))
  })
  useEffect(() => {
    if (walking !== null) showChord(walking)
  }, [walking])
  return {
    chords,
    voiced,
    onShow: (shown, place) => {
      if (place !== undefined) setChosen(place)
      onShow(shown)
    },
    playing: playback.playing,
    sounding:
      typeof playback.playing === 'number' && playback.playing >= 0
        ? playback.playing
        : (walking ?? (chooses && playback.playing === null ? chosen : null)),
    looping,
    onLoop: () => setLooping((was) => !was),
    onPlay: () => {
      ended.current.stopped = playback.playing === 'row'
      playback.toggle('row', rowSounds)
    },
    onPlayChord: (place) => {
      setChosen(place)
      const chord = chords[place]?.chord
      const hands = voiced[place]
      if (!chord || !hands) return
      onShow(voicedShown(chord, hands))
      playback.toggle(place, () => chordSounds(bothHands(hands), { arpeggio: false }))
    },
  }
}
