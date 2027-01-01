import { KeyDiagram } from '@piano/ui/music'
import { useTranslation } from 'react-i18next'
import { usePieceInversions } from '@/features/preferences'
import type { DiagramChord } from '@/features/playback'
import { printedSymbol } from '@piano/music'
import { useHearChord } from '@/shared/lib/services'
import { PlayButton, Sheet } from '@piano/ui'
import { ChordLearning, type ChordLearn } from './ChordLearning'
import { DiagramInversionField } from './DiagramInversionField'

export function ChordDetailsSheet({
  open,
  onOpenChange,
  chord,
  learn,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  chord: DiagramChord
  learn?: ChordLearn | undefined
}) {
  const { t } = useTranslation('music')
  const playback = useHearChord(chord.keys)
  const inversions = usePieceInversions()
  return (
    <Sheet
      laptop="popover"
      width="w-105"
      height={learn ? 560 : 320}
      open={open}
      onOpenChange={onOpenChange}
      title={t('chordSheet.title', { symbol: printedSymbol(chord.symbol) })}
      footer={
        <PlayButton
          size="large"

          playing={playback.playing}
          onPlay={playback.toggle}
          className="w-full"
        >
          {t('play')}
        </PlayButton>
      }
    >
      <div className="flex flex-col items-center gap-4 pt-2">
        <KeyDiagram chord={chord} className="max-w-md" />
        {inversions ? (
          <div className="w-full max-w-md">
            <DiagramInversionField chord={chord} choose={inversions.choose} />
          </div>
        ) : null}
        {learn ? <ChordLearning key={chord.symbol} chord={chord} {...learn} /> : null}
      </div>
    </Sheet>
  )
}
