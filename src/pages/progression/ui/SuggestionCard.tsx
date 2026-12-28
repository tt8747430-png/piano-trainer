import type { ShownKeys } from '@piano/ui/music'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Play } from 'lucide-react'
import { Row } from '@piano/ui'
import { useProgression } from '@/features/playback'
import { printedChord, type Chord, type PassingChords } from '@piano/music'

export function SuggestionCard({
  way,
  from,
  to,
  onShow,
}: {
  way: PassingChords
  from: Chord
  to: Chord
  onShow: (shown: ShownKeys) => void
}) {
  const { t } = useTranslation('practice')
  const [first, second] = way.chords
  const chords = useMemo(
    () => [from, ...way.chords, to].map((chord) => ({ chord })),
    [from, way, to],
  )
  const { playing, onPlay } = useProgression({ chords, onShow })
  return (
    <li>
      <Row
        size="place"
        icon={Play}
        paint="yellow"
        aria-pressed={playing === 'row'}
        onClick={onPlay}
        title={t('passingChords.into', {
          chords: way.chords.map(printedChord).join(' '),
          to: printedChord(to),
        })}
        detail={t(`passingChords.kind.${way.kind}.why`, {
          chord: first ? printedChord(first) : '',
          next: second ? printedChord(second) : '',
          to: printedChord(to),
        })}
      />
    </li>
  )
}
