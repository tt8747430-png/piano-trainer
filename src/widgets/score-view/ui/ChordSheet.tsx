import { PlayLabel, ChordDiagram } from '@piano/ui/music'
import { useTranslation } from 'react-i18next'
import { usePieceInversions } from '@/features/preferences'
import type { DiagramChord } from '@/features/playback'
import { printedSymbol } from '@piano/music'
import { chordSounds } from '@/shared/lib/schedule'
import { usePlayback } from '@/shared/lib/services'
import { Sheet, SheetContent } from '@piano/ui'
import { Button } from '@piano/ui/primitives/button'
import { ChordLearning, type ChordLearn } from './ChordLearning'
import { DiagramInversionField } from './DiagramInversionField'

export function ChordSheet({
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
  const { t } = useTranslation(['music', 'common'])
  const playback = usePlayback<'chord'>()
  const inversions = usePieceInversions()
  const play = () => playback.toggle('chord', () => chordSounds(chord.keys, { arpeggio: false }))
  return (
    <Sheet at={{ width: 'w-105' }} open={open} onOpenChange={onOpenChange}>
      <SheetContent
        title={t('music:chordSheet.title', { symbol: printedSymbol(chord.symbol) })}
        footer={
          <div className="flex gap-3">
            <Button
              size="lg"
              variant="outline"
              className="flex-1"
              onClick={() => onOpenChange(false)}
            >
              {t('common:close')}
            </Button>
            <Button size="lg" className="flex-1" onClick={play}>
              <PlayLabel playing={playback.playing === 'chord'}>{t('music:play')}</PlayLabel>
            </Button>
          </div>
        }
      >
        <div className="flex flex-col items-center gap-4 pt-2">
          <ChordDiagram chord={chord} className="max-w-md" />
          {inversions ? (
            <div className="w-full max-w-md">
              <DiagramInversionField chord={chord} choose={inversions.choose} />
            </div>
          ) : null}
          {learn ? <ChordLearning key={chord.symbol} chord={chord} {...learn} /> : null}
        </div>
      </SheetContent>
    </Sheet>
  )
}
