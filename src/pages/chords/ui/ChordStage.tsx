import { useMemo } from 'react'
import { selectChords, useSettings } from '@/entities/settings'
import { Piano } from '@/features/playback'
import { chordMarks } from '../model/chord-labels'
import { framedChord } from '../model/chord-range'
import { viewChord, type ChordView } from '../model/chord-view'

export function ChordStage({ chord }: { chord: ChordView }) {
  const { labels, range, rangeFrom } = useSettings(selectChords)
  const marks = useMemo(() => {
    const { placed, fingers } = viewChord(chord)
    return chordMarks(placed, fingers, labels)
  }, [chord, labels])
  const { low, high } = framedChord(chord, range, rangeFrom)
  return <Piano place="page" range={{ from: low, to: high }} marks={marks} />
}
