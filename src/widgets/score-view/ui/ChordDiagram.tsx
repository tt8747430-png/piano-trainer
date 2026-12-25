import { useTranslation } from 'react-i18next'
import { useNoteSpelling } from '@/shared/i18n'
import { DIAGRAM_KEYS, type DiagramChord } from '@/features/playback'
import { printedSymbol } from '@/shared/lib/music'
import { KeyDiagram } from '@/shared/ui'

export function ChordDiagram({
  chord,
  muted = false,
  className,
}: {
  chord: DiagramChord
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
