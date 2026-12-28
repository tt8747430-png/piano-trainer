import { useNoteSpelling } from '@piano/ui/lib'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { pitchClass, printedSymbol, spellInKey, type Key, type Midi } from '@piano/music'
import { keyListParam } from '@/shared/lib'
import { Group } from '@piano/ui'
import { findChord, readingAt, type Finding } from '../model/finding'
import { chordLabel, useChordAbout } from './use-chord-about'

interface Said {
  readonly symbol: string
  readonly detail: string
  readonly heard: string
}

export function ChordTrail({
  chords,
  musicKey,
  slash,
  chosen,
}: {
  chords: readonly (readonly Midi[])[]
  musicKey: Key
  slash: boolean
  chosen?: { readonly keys: readonly Midi[]; readonly at: number }
}) {
  const chosenKeys = chosen ? keyListParam(chosen.keys) : undefined
  const chosenAt = chosen?.at ?? 0
  const { t } = useTranslation(['practice', 'music'])
  const about = useChordAbout()
  const spell = useNoteSpelling()
  const shown = chords
  const names = useMemo(
    () =>
      shown.map((keys, i): Said => {
        const finding: Finding = findChord(keys, musicKey)
        switch (finding.kind) {
          case 'chord': {
            const newest = i === shown.length - 1 && keyListParam(keys) === chosenKeys
            const best = readingAt(finding.readings, newest ? chosenAt : 0)
            const detail = about(best, { slash }).join(' · ')
            const symbol = printedSymbol(chordLabel(best, slash))
            return { symbol, detail, heard: `${symbol} ${detail}`.trim() }
          }
          case 'interval':
            return {
              symbol: finding.power
                ? printedSymbol(finding.power)
                : t(`music:interval.${finding.interval}.short`),
              detail: '',
              heard: t(`music:interval.${finding.interval}.name`),
            }
          case 'note': {
            const symbol = spell(finding.note)
            return { symbol, detail: '', heard: symbol }
          }
          default:
            return {
              symbol: '',
              detail: '',
              heard: keys.map((each) => spell(spellInKey(pitchClass(each), musicKey))).join(' '),
            }
        }
      }),
    [shown, musicKey, t, about, slash, chosenKeys, chosenAt, spell],
  )
  const before = names.slice(0, -1).filter((name) => name.symbol !== '')
  if (before.length === 0) return null
  return (
    <Group title={t('practice:chordFinder.played')} tag="h3" surface="bare" className="px-4 py-3">
      <ul className="flex flex-wrap gap-2">
        {before.map((name, i) => (
          <li
            key={i}
            aria-label={name.heard}
            className="flex h-9 items-center rounded-control bg-muted px-3 text-subhead font-semibold"
          >
            {name.symbol}
          </li>
        ))}
      </ul>
    </Group>
  )
}
