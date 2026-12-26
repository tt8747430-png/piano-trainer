import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import {
  chordsMusic,
  FittedRow,
  ROW_TEMPO,
  StaffAndPlay,
  staffLines,
  TappableStaff,
} from '@/features/playback'
import { parseChordSymbol, printedSymbol, type SpelledNote } from '@/shared/lib/music'
import { chordSounds, walkSounds } from '@/shared/lib/schedule'
import { usePlayback } from '@/shared/lib/services'
import { PlayButton, PlayToggle, type ShownKeys, unmarked } from '@/shared/ui'
import { placeExample, placeUnder } from '../model/chord-example'

const ON_A_STAFF = 8
const STAFF_TEMPO = 120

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
        <FittedRow>
          <div className="flex flex-col items-start gap-2">
            {lines.map(({ from, music, score, staff }) => (
              <TappableStaff
                key={from}
                music={music}
                score={score}
                staff={staff}
                firstBar={from + 1}
                tempo={STAFF_TEMPO}
                barShown={(bar) => examples[from + bar]}
                onShow={onShow}
              />
            ))}
          </div>
        </FittedRow>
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
