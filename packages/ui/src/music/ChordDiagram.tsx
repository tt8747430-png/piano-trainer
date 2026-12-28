import { useTranslation } from 'react-i18next'
import { DIAGRAM_KEYS, printedSymbol, type Midi, type SpelledNote } from '@piano/music'
import { useNoteSpelling } from '../lib'
import { KeyDiagram } from './KeyDiagram'

export interface DrawnChord {
  readonly symbol: string
  readonly keys: readonly Midi[]
  readonly ring: Midi | null
  readonly notes: readonly SpelledNote[]
}

export function ChordDiagram({
  chord,
  muted = false,
  className,
}: {
  chord: DrawnChord
  muted?: boolean
  className?: string
}) {
  const { t } = useTranslation('music')
  const spell = useNoteSpelling()
  const notes = chord.notes.map(spell).join(' ')
  return (
    <KeyDiagram
      keys={chord.keys}
      range={DIAGRAM_KEYS}
      ring={chord.ring ?? undefined}
      label={t('chordDiagram', { symbol: printedSymbol(chord.symbol), notes })}
      muted={muted}
      className={className}
    />
  )
}
