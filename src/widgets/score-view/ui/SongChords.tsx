import { SongChordList } from '@piano/ui/music'
import { useState } from 'react'
import type { DiagramChord } from '@/features/playback'
import { ChordDetailsSheet } from './ChordDetailsSheet'

export function SongChords({ chords }: { chords: readonly DiagramChord[] }) {
  const [shown, setShown] = useState<{ symbol: string; open: boolean } | null>(null)
  const chord = shown ? chords.find(({ symbol }) => symbol === shown.symbol) : undefined
  return (
    <>
      <SongChordList
        look="cards"
        chords={chords}
        onChord={(symbol) => setShown({ symbol, open: true })}
      />
      {shown && chord ? (
        <ChordDetailsSheet
          chord={chord}
          open={shown.open}
          onOpenChange={(open) => setShown({ ...shown, open })}
        />
      ) : null}
    </>
  )
}
