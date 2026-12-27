import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useNoteSpelling } from '@/shared/i18n'
import { cn } from '@/shared/lib'
import { printedSymbol, type FoundChord, type Midi } from '@/shared/lib/music'
import { Group } from '@/shared/ui'
import { readingAt, toneOfKey, type Finding } from '../model/finding'
import { chordLabel, useChordAbout } from './use-chord-about'

export type ChordSource = 'held' | 'last' | 'tapped'

function Named({ name, line, quiet = false }: { name: ReactNode; line?: string; quiet?: boolean }) {
  return (
    <div className="flex flex-col gap-1">
      <h2
        className={cn(
          'font-display text-5xl large-text:text-[14vw] leading-[1.05] font-bold tracking-title text-balance',
          quiet && 'text-[2.25rem]',
        )}
      >
        {name}
      </h2>
      {line ? (
        <p className="ms-0.5 text-subhead leading-natural text-pretty text-muted-foreground">
          {line}
        </p>
      ) : null}
    </div>
  )
}

export function FoundChordName({
  finding,
  keys,
  reading,
  slash,
  keysFolded,
}: {
  finding: Finding
  keys: readonly Midi[]
  reading: number
  slash: boolean
  keysFolded: boolean
}) {
  const { t } = useTranslation(['practice', 'music'])
  const about = useChordAbout()
  const spell = useNoteSpelling()
  switch (finding.kind) {
    case 'empty':
      return (
        <Named
          name={t('practice:chordFinder.promptTitle')}
          line={t(keysFolded ? 'practice:chordFinder.promptFolded' : 'practice:chordFinder.prompt')}
        />
      )
    case 'note':
      return <Named name={spell(finding.note)} line={t('practice:chordFinder.note')} />
    case 'interval':
      return finding.power ? (
        <Named
          name={printedSymbol(finding.power)}
          line={`${t('practice:chordFinder.powerChord')} · ${t(`music:interval.${finding.interval}.name`)}`}
        />
      ) : (
        <Named name={t(`music:interval.${finding.interval}.name`)} />
      )
    case 'none':
      return <Named name={t('practice:chordFinder.none')} quiet />
    case 'chord': {
      const shown = readingAt(finding.readings, reading)
      return (
        <Named
          name={printedSymbol(chordLabel(shown, slash))}
          line={about(shown, { keys, slash }).join(' · ')}
        />
      )
    }
  }
}

const TONE_WORDS = ['2', '3', '4', '5', '6', '7', '9', '11', '13'] as const

export function ChordNotes({ found, keys }: { found: FoundChord; keys: readonly Midi[] }) {
  const { t } = useTranslation('practice')
  const spell = useNoteSpelling()
  const seen = new Set<string>()
  const tiles = [...keys]
    .sort((a, b) => a - b)
    .flatMap((key, place) => {
      const tone = toneOfKey(found, key)
      if (!tone || seen.has(tone.degree)) return []
      seen.add(tone.degree)
      const number = tone.degree.replace(/^[^0-9]+/, '')
      const plain = number === tone.degree || number === '3' || number === '7'
      const word = plain ? TONE_WORDS.find((each) => each === number) : undefined
      const part =
        tone.degree === '1'
          ? t('chordFinder.tone.root')
          : word
            ? t(`chordFinder.tone.${word}`)
            : tone.degree
      return [{ note: spell(tone.note), degree: tone.degree, part, bass: place === 0 }]
    })
  return (
    <ul
      aria-label={t('chordFinder.notes')}
      className="grid gap-2"
      style={{ gridTemplateColumns: `repeat(${Math.min(tiles.length, 6)}, minmax(0, 1fr))` }}
    >
      {tiles.map((tile) => (
        <li
          key={tile.degree}
          className="flex h-18 flex-col items-center justify-center rounded-control bg-card text-center ring-1 large-text:h-auto large-text:min-h-18 large-text:py-1 ring-border"
        >
          <span className="text-long-title/natural font-bold large-text:text-[7vw]/natural">
            {tile.note}
          </span>
          <span className="text-xs text-muted-foreground large-text:text-[3.8vw]/tight">
            {tile.bass ? t('chordFinder.bassDegree', { degree: tile.part }) : tile.part}
          </span>
        </li>
      ))}
    </ul>
  )
}

export function ChordReadings({
  readings,
  reading,
  slash,
  onReading,
}: {
  readings: readonly [FoundChord, ...FoundChord[]]
  reading: number
  slash: boolean
  onReading: (at: number) => void
}) {
  const { t } = useTranslation('practice')
  const shown = chordLabel(readingAt(readings, reading), slash)
  const listed = readings.flatMap((each, at) =>
    readings.findIndex((other) => chordLabel(other, slash) === chordLabel(each, slash)) === at
      ? [{ at, label: chordLabel(each, slash) }]
      : [],
  )
  const others = listed.filter(({ label }) => label !== shown)
  if (others.length === 0) return null
  return (
    <Group title={t('chordFinder.readings')} tag="h3" surface="chips" className="px-4 py-3">
      {others.map(({ at, label }) => (
        <button
          key={label}
          type="button"
          aria-label={t('chordFinder.reading', { symbol: printedSymbol(label) })}
          onClick={() => onReading(at)}
          className="transition-[filter] before:absolute before:inset-x-0 before:-inset-y-1.5 hover:brightness-95"
        >
          {printedSymbol(label)}
        </button>
      ))}
    </Group>
  )
}
