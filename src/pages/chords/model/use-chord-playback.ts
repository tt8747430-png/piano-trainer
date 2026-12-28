import { usePlayKey } from '@piano/ui/music'
import { useEffect, useRef, useState } from 'react'
import { useProgressStoreApi } from '@/entities/progress'
import { recordKeyPractised } from '@/features/progress'
import { chordSounds, chordsInTurn, turnStarts } from '@/shared/lib/schedule'
import { usePlayback } from '@/shared/lib/services'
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
  const [turnAt, setSounding] = useState<number | null>(null)
  const sounding = playback.playing === null ? null : turnAt
  const turns = useRef<ReturnType<typeof setTimeout>[]>([])
  const clearTurns = () => {
    turns.current.forEach(clearTimeout)
    turns.current = []
  }
  const stopTurns = () => {
    clearTurns()
    setSounding(null)
  }
  useEffect(() => {
    if (playback.playing === null) clearTurns()
  }, [playback.playing])
  useEffect(() => clearTurns, [])
  const sound = (id: 'chord' | 'arpeggio') => {
    const keys = chordViews(chord).map(chordKeys)
    const arpeggio = id === 'arpeggio'
    stopTurns()
    playback.toggle(id, () =>
      all ? chordsInTurn(keys, { arpeggio }) : chordSounds(chordKeys(chord), { arpeggio }),
    )
    if (all && playback.playing !== id)
      turns.current = turnStarts(keys, { arpeggio }).map((start, i) =>
        setTimeout(() => setSounding(i), start * 1000),
      )
  }
  const [playAs, setPlayAs] = useState<'chord' | 'arpeggio'>('chord')
  usePlayKey(() => sound(playAs))
  return {
    playAs,
    setPlayAs,
    only,
    setOnly,
    several,
    all,
    playing: playback.playing === playAs,
    sounding,
    sound: () => sound(playAs),
  }
}
