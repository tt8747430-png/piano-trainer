import type { ShownKeys } from '@piano/ui/music'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { chordsMusic, rowOnsets, STAFF_TEMPO, WrittenMusic } from '@/features/playback'
import { parseChordSymbol, printedSymbol, splitHands, type SpelledNote } from '@piano/music'
import { chordSounds } from '@/shared/lib/schedule'
import { usePlayback, usePlayhead } from '@/shared/lib/services'
import { PlayButton } from '@piano/ui'
import { placedChords, placedSounds } from '../model/chord-example'

const ON_A_STAFF = 8

export function ChordExamples({
  symbols,
  melody,
  onShow,
}: {
  symbols: readonly string[]
  melody?: SpelledNote | undefined
  onShow?: (shown: ShownKeys) => void
}) {
  const { t } = useTranslation('music')
  const playback = usePlayback<number | 'row'>()
  const examples = useMemo(() => placedChords(symbols, melody), [symbols, melody])
  const music = useMemo(() => {
    if (symbols.length > ON_A_STAFF) return null
    return chordsMusic(
      symbols.map((symbol, place) => ({
        chord: parseChordSymbol(symbol),
        symbol,
        hands: splitHands(examples[place]?.keys ?? []),
      })),
    )
  }, [symbols, examples])
  const onsets = useMemo(() => rowOnsets(examples.length), [examples.length])
  const reached = usePlayhead(playback.playing === 'row' ? playback.handle : null, onsets)
  if (music)
    return (
      <div className="flex items-center gap-3">
        <PlayButton
          label={t('play')}
          playing={playback.playing === 'row'}
          onPlay={() => playback.toggle('row', () => placedSounds(examples))}
        />
        <WrittenMusic
          music={music}
          tempo={STAFF_TEMPO}
          sounding={reached === null ? null : (music.bars[reached]?.startTick ?? null)}
        />
      </div>
    )
  return (
    <div className="flex flex-wrap gap-2">
      {symbols.map((symbol, place) => {
        const example = examples[place]
        if (!example) return null
        return (
          <PlayButton
            key={place}
            label={printedSymbol(symbol)}
            playing={playback.playing === place}
            className="min-w-16 justify-center px-4"
            onPlay={() => {
              onShow?.(example)
              playback.toggle(place, () => chordSounds(example.keys, { arpeggio: false }))
            }}
            tile={<span className="text-xl font-semibold">{printedSymbol(symbol)}</span>}
          />
        )
      })}
    </div>
  )
}
