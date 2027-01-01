import { useEffect, useState } from 'react'
import { selectChordFinder, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { useKeysDown } from '@/features/playback'
import { rememberChords } from '@/features/preferences'
import { keyListParam, readKeyList, toggled, useSetSearch, useWakeLock } from '@/shared/lib'
import {
  keyFromParam,
  lowestFirst,
  pitchClass,
  pitchClassOf,
  type Key,
  type Midi,
  type NamingLevel,
} from '@piano/music'
import { EMPTY_LOG, logKeys, type ChordLog } from './chord-log'
import { findChord, namesChord, readingAt, type Finding } from './finding'
import type { ChordSource } from '../ui/FoundChordName'
import type { ChordFinderView } from './chord-finder-view'

interface ChordFinder {
  readonly keys: readonly Midi[]
  readonly tapped: ReadonlySet<Midi>
  readonly source: ChordSource
  readonly musicKey: Key
  readonly finding: Finding
  readonly played: readonly (readonly Midi[])[]
  readonly inKeys: boolean
  readonly slash: boolean
  readonly naming: NamingLevel
  readonly scale: boolean
  readonly reading: number
  setReading(at: number): void
  tap(key: Midi): void
  recall(keys: readonly Midi[]): void
  readonly canClear: boolean
  clear(): void
  readonly canForget: boolean
  forget(): () => void
}

export function useChordFinder(view: ChordFinderView): ChordFinder {
  useWakeLock()
  const setSearch = useSetSearch<ChordFinderView>()
  const held = useKeysDown()
  const store = useSettingsStoreApi()
  const settings = useSettings(selectChordFinder)
  const tapped = readKeyList(view.keys)
  const down = held.size > 0 ? lowestFirst(held) : tapped
  const downKey = keyListParam(down)

  const [opened] = useState(
    () => settings.remember && keyListParam(settings.chords.at(-1) ?? []) === downKey,
  )
  const [log, setLog] = useState<ChordLog>(() =>
    !settings.remember
      ? EMPTY_LOG
      : opened
        ? { chords: settings.chords, held: down, letGo: false }
        : { ...EMPTY_LOG, chords: settings.chords },
  )
  const [heard, setHeard] = useState(opened ? downKey : '')
  const [cleared, setCleared] = useState(false)
  const [recalled, setRecalled] = useState<string | null>(null)
  if (downKey !== heard) {
    setHeard(downKey)
    setLog((current) =>
      downKey === recalled ? { ...current, held: down, letGo: true } : logKeys(current, down),
    )
    setRecalled(null)
    if (down.length > 0) setCleared(false)
  }

  const last = log.chords.at(-1) ?? []
  const keys = held.size > 0 ? last : tapped.length > 0 ? tapped : cleared ? [] : last
  const source: ChordSource = held.size > 0 ? 'held' : tapped.length > 0 ? 'tapped' : 'last'
  const musicKey = keyFromParam(view.key)

  const shownKey = keyListParam(keys)
  const [reading, setReading] = useState({ keys: shownKey, at: 0 })
  const at = reading.keys === shownKey ? reading.at : 0

  const { remember } = settings
  useEffect(() => {
    if (remember) rememberChords(store, log.chords.filter(namesChord))
  }, [store, remember, log.chords])

  const finding = findChord(keys, musicKey, settings.naming)
  const root =
    finding.kind === 'chord' ? pitchClassOf(readingAt(finding.readings, at).chord.root) : null

  const write = (keysParam: string) => setSearch({ keys: keysParam })

  return {
    keys,
    tapped: new Set(tapped),
    source,
    musicKey,
    finding,
    played: log.chords,
    inKeys: settings.inKeys,
    slash: settings.slash,
    naming: settings.naming,
    scale: settings.scale,
    reading: at,
    setReading: (next) => setReading({ keys: shownKey, at: next }),
    tap: (key) =>
      write(
        tapped.includes(key) && root !== null && pitchClass(key) === root
          ? ''
          : keyListParam(toggled(tapped, key)),
      ),
    recall: (chord) => {
      const param = keyListParam(chord)
      if (param !== downKey) setRecalled(param)
      write(param)
    },
    canClear: tapped.length > 0,
    clear: () => {
      setCleared(true)
      write('')
    },
    canForget: log.chords.length > 0,
    forget: () => {
      const kept = log
      setLog(EMPTY_LOG)
      setHeard(downKey)
      return () => setLog(kept)
    },
  }
}
