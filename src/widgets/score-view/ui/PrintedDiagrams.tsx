import { RaisedSymbol } from '@piano/ui/music'
import { useTranslation } from 'react-i18next'
import type { DiagramChord } from '@/features/playback'
import { ChordDiagram } from './ChordDiagram'

export function PrintedDiagrams({ chords }: { chords: readonly DiagramChord[] }) {
  const { t } = useTranslation('music')
  if (chords.length === 0) return null
  return (
    <section className="flex flex-col gap-6 break-before-page">
      <h2 className="font-sans text-xl font-bold">{t('chordSummary')}</h2>
      <div className="grid grid-cols-4 gap-x-6 gap-y-8 pe-0.5">
        {chords.map((chord) => (
          <figure
            key={chord.symbol}
            className="flex flex-col items-center gap-2 break-inside-avoid"
          >
            <ChordDiagram chord={chord} />
            <figcaption className="font-display text-2xl leading-none font-semibold">
              <RaisedSymbol symbol={chord.symbol} />
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  )
}
