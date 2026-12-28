import { ChordSummary } from '@piano/ui/music'
import { useState } from 'react'
import type { DiagramChord } from '@/features/playback'
import { ChordSheet } from './ChordSheet'

export function SongChords({ chords }: { chords: readonly DiagramChord[] }) {
  const [shown, setShown] = useState<{ symbol: string; open: boolean } | null>(null)
  const chord = shown ? chords.find(({ symbol }) => symbol === shown.symbol) : undefined
  return (
    <>
      <ChordSummary chords={chords} onChord={(symbol) => setShown({ symbol, open: true })} />
      {shown && chord ? (
        <ChordSheet
          chord={chord}
          open={shown.open}
          onOpenChange={(open) => setShown({ ...shown, open })}
        />
      ) : null}
    </>
  )
}
