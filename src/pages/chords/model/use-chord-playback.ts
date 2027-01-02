import { usePlayKey } from '@piano/ui/music'
import { useEffect, useState } from 'react'
import { useProgressStoreApi } from '@/entities/progress'
import { recordKeyPractised } from '@/features/progress'
import { chordSounds, chordsInTurn, turnStarts } from '@/shared/lib/schedule'
import { usePlayback, usePlayhead } from '@/shared/lib/services'
import { type ChordView, chordKeys, chordSteps, chordViews } from './chord-view'

export function useChordPlayback(chord: ChordView) {
  const playback = usePlayback<string>()
  const progress = useProgressStoreApi()
  useEffect(() => {
    if (playback.playing !== null && chord.key) recordKeyPractised(progress, chord.key, new Date())
  }, [playback.playing, chord.key, progress])
  const [only, setOnly] = useState(false)
  const several = chordSteps(chord).length > 1
  const all = several && !only
  const [turns, setTurns] = useState<readonly number[]>([])
  const sounding = usePlayhead(playback.handle, turns)
  const [playAs, setPlayAs] = useState<'chord' | 'arpeggio'>('chord')
  const playing = playback.playing !== null
  const playOrStop = () => {
    if (playing) return playback.stop()
    const keys = chordViews(chord).map(chordKeys)
    const arpeggio = playAs === 'arpeggio'
    setTurns(all ? turnStarts(keys, { arpeggio }) : [])
    playback.start(
      'chords',
      all ? chordsInTurn(keys, { arpeggio }) : chordSounds(chordKeys(chord), { arpeggio }),
    )
  }
  usePlayKey(playOrStop)
  return {
    playAs,
    setPlayAs,
    only,
    setOnly,
    several,
    all,
    playing,
    sounding,
    playOrStop,
  }
}
