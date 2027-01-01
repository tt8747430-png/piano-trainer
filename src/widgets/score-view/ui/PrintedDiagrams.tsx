import { ChordSymbol, KeyDiagram } from '@piano/ui/music'
import { useTranslation } from 'react-i18next'
import type { DiagramChord } from '@/features/playback'

export function PrintedDiagrams({ chords }: { chords: readonly DiagramChord[] }) {
  const { t } = useTranslation('music')
  if (chords.length === 0) return null
  return (
    <section data-slot="printed-diagrams" className="flex flex-col gap-6 break-before-page">
      <h2 className="section-title">{t('songChordList')}</h2>
      <div className="grid grid-cols-4 gap-x-6 gap-y-8 pe-0.5">
        {chords.map((chord) => (
          <figure
            key={chord.symbol}
            className="flex flex-col items-center gap-2 break-inside-avoid"
          >
            <KeyDiagram chord={chord} />
            <figcaption className="font-score text-2xl leading-none font-semibold">
              <ChordSymbol symbol={chord.symbol} />
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  )
}
