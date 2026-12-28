import { KeyDiagram } from '@piano/ui/music'
import { useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { usePieceInversions } from '@/features/preferences'
import type { DiagramChord } from '@/features/playback'
import { printedSymbol } from '@piano/music'
import { chordSounds } from '@/shared/lib/schedule'
import { usePlayback } from '@/shared/lib/services'
import { PlayButton, Sheet, SheetContent, Button } from '@piano/ui'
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
  const { t } = useTranslation(['music', 'common'])
  const playback = usePlayback<'chord'>()
  const inversions = usePieceInversions()
  const closeButton = useRef<HTMLButtonElement>(null)
  const play = () => playback.toggle('chord', () => chordSounds(chord.keys, { arpeggio: false }))
  return (
    <Sheet
      laptop="popover"
      width="w-105"
      height={learn ? 560 : 320}
      open={open}
      onOpenChange={onOpenChange}
    >
      <SheetContent
        title={t('music:chordSheet.title', { symbol: printedSymbol(chord.symbol) })}
        initialFocus={() => closeButton.current ?? true}
        footer={
          <div className="flex gap-3">
            <Button
              ref={closeButton}
              size="large"
              tone="outline"
              className="flex-1"
              onClick={() => onOpenChange(false)}
            >
              {t('common:close')}
            </Button>
            <PlayButton
              labelled
              size="large"
              label={t('music:play')}
              playing={playback.playing === 'chord'}
              onPlay={play}
              className="flex-1"
            />
          </div>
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
      </SheetContent>
    </Sheet>
  )
}
