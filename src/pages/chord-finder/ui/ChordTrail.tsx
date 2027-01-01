import { Link } from '@tanstack/react-router'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { keyParam, printedSymbol, type Key, type Midi, type NamingLevel } from '@piano/music'
import { keyListParam } from '@/shared/lib'
import { Button, Group } from '@piano/ui'
import { findChord, namesChord, readingAt } from '../model/finding'
import { chordSheetLine } from '../model/played-chords'
import { chordLabel, useChordAbout } from './use-chord-about'

export function ChordTrail({
  chords,
  musicKey,
  slash,
  naming,
  chosen,
  onRecall,
}: {
  chords: readonly (readonly Midi[])[]
  musicKey: Key
  slash: boolean
  naming: NamingLevel
  chosen: { readonly keys: readonly Midi[]; readonly at: number }
  onRecall: (keys: readonly Midi[]) => void
}) {
  const { t } = useTranslation('practice')
  const about = useChordAbout()
  const chosenKeys = keyListParam(chosen.keys)
  const named = useMemo(
    () =>
      chords.filter(namesChord).flatMap((keys) => {
        const finding = findChord(keys, musicKey, naming)
        const shown = keyListParam(keys) === chosenKeys
        if (finding.kind === 'interval' && finding.power) {
          const symbol = printedSymbol(finding.power)
          return [{ keys, shown, symbol, heard: symbol }]
        }
        if (finding.kind !== 'chord') return []
        const best = readingAt(finding.readings, shown ? chosen.at : 0)
        const symbol = printedSymbol(chordLabel(best, slash))
        return [{ keys, shown, symbol, heard: `${symbol} ${about(best, { slash }).join(' · ')}` }]
      }),
    [chords, musicKey, slash, naming, chosenKeys, chosen.at, about],
  )
  const line = useMemo(() => chordSheetLine(chords, musicKey), [chords, musicKey])
  if (named.length < 2) return null
  return (
    <Group
      title={t('chordFinder.played')}
      tag="h3"
      surface="bare"
      className="px-4 py-3"
      action={
        line
          ? {
              label: t('progressions.inChordPlayer'),
              render: (
                <Link to="/practice/chord-player" search={{ p: line, key: keyParam(musicKey) }} />
              ),
            }
          : undefined
      }
    >
      <ul className="flex flex-wrap gap-2">
        {named.map(({ keys, shown, symbol, heard }, i) => (
          <li key={i}>
            <Button tone="outline" pressed={shown} label={heard} onClick={() => onRecall(keys)}>
              {symbol}
            </Button>
          </li>
        ))}
      </ul>
    </Group>
  )
}
