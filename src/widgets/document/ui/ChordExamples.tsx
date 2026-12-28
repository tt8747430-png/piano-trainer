import { StaffAndPlay } from '@piano/ui/music'
import { type ShownKeys, unmarked } from '@piano/ui/music'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { chordsMusic, ROW_TEMPO, staffLines, TappableLines } from '@/features/playback'
import { parseChordSymbol, printedSymbol, type SpelledNote } from '@piano/music'
import { chordSounds, walkSounds } from '@/shared/lib/schedule'
import { usePlayback } from '@/shared/lib/services'
import { PlayButton, PlayToggle } from '@piano/ui'
import { placeExample, placeUnder } from '../model/chord-example'

const ON_A_STAFF = 8

export function ChordExamples({
  symbols,
  melody,
  onShow,
}: {
  symbols: readonly string[]
  melody?: SpelledNote | undefined
  onShow: (shown: ShownKeys) => void
}) {
  const { t } = useTranslation('music')
  const playback = usePlayback<number | 'row'>()
  const examples = useMemo(
    () => symbols.map((symbol) => (melody ? placeUnder(symbol, melody) : placeExample(symbol))),
    [symbols, melody],
  )
  const lines = useMemo(() => {
    if (symbols.length > ON_A_STAFF) return null
    return staffLines(
      symbols.map((symbol, place) => ({
        chord: parseChordSymbol(symbol),
        symbol,
        keys: examples[place]?.keys ?? [],
      })),
      (shown) => chordsMusic(shown),
    )
  }, [symbols, examples])
  if (lines) {
    const keys = examples.map((example) => example.keys)
    return (
      <StaffAndPlay
        play={
          <PlayButton
            label={t('play')}
            playing={playback.playing === 'row'}
            onClick={() => {
              onShow(unmarked(keys.flat()))
              playback.toggle('row', () => walkSounds(keys, { arpeggio: false, tempo: ROW_TEMPO }))
            }}
          />
        }
      >
        <TappableLines lines={lines} shownAt={(place) => examples[place]} onShow={onShow} />
      </StaffAndPlay>
    )
  }
  return (
    <div className="flex flex-wrap gap-2">
      {symbols.map((symbol, place) => {
        const example = examples[place]
        if (!example) return null
        const playing = playback.playing === place
        return (
          <PlayToggle
            key={place}
            playing={playing}
            className="h-12 min-w-16 px-4"
            onClick={() => {
              onShow(example)
              playback.toggle(place, () => chordSounds(example.keys, { arpeggio: false }))
            }}
          >
            <span className="font-display text-xl font-semibold">{printedSymbol(symbol)}</span>
          </PlayToggle>
        )
      })}
    </div>
  )
}
