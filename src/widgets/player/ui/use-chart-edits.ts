import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { say, sayUndo, standAt } from '@piano/ui'
import { elementIn, useLatestCallback, useLocale } from '@piano/ui/lib'
import { NO_CHORD_ENTRY, printedChord, readChordEntry, typedChord, type Chord } from '@piano/music'
import {
  duplicateSection,
  insertChord,
  moveChordAcross,
  removeChord,
  removeSection,
  resizeChord,
  sectionChords,
  sectionKindName,
  setChord,
  transposeSection,
  withSection,
  type SheetSection,
  type ChordPlace,
} from '@piano/music/arrangement'
import { chordAt, nextPlace } from '../model/chart-places'
import { useSectionMoves } from '../model/section-moves'
import { litKeys } from '../model/lit-keys'
import type { ArrangerPlay } from '../model/use-arranger-play'
import { watchChordTracks, type ChordTrackInHand } from '../model/use-chord-track'
import { useHeardChord } from '../model/use-heard-chord'
import type { TileActs } from './ChordTile'
import { tileAt } from './dom-hooks'

export interface ChartActs extends TileActs {
  add(section: number, typed?: string): void
}

interface OpenChord {
  readonly place: ChordPlace
  readonly aside: 'start' | 'end'
  readonly typed?: string
}

export type ChartEdits = ReturnType<typeof useChartEdits>

function chordOf(typed: string, previous: Chord | undefined): Chord | null {
  const entry = readChordEntry(typedChord(typed), previous)
  return entry === NO_CHORD_ENTRY ? null : entry
}

export function useChartEdits(hand: ChordTrackInHand, band: ArrangerPlay) {
  const { t } = useTranslation('practice')
  const locale = useLocale()
  const { shown } = hand
  const { playing, lit } = band
  const meter = shown.meter
  const [opened, setOpened] = useState<OpenChord | null>(null)
  const [picked, setPicked] = useState<ChordPlace | null>(null)
  const [added, setAdded] = useState<ChordPlace | null>(null)
  useSectionMoves(hand, (place) => {
    const followed = <Place extends ChordPlace>(each: Place | null): Place | null => {
      const section = each && place(each.section)
      return each && section !== null ? { ...each, section } : null
    }
    setPicked(followed(picked))
    setAdded(followed(added))
    setOpened((each) => {
      const at = each && followed(each.place)
      return each && at ? { ...each, place: at } : null
    })
  })
  if (playing && lit && (lit.section !== picked?.section || lit.index !== picked.index))
    setPicked(lit)

  const inSection = (section: number, change: (each: SheetSection) => SheetSection) =>
    hand.editShown((sheet) => withSection(sheet, section, change))
  const sound = useHeardChord()
  const hear = (chord: Chord) => {
    if (!playing) sound(litKeys(chord).keys)
  }
  const undoable = (message: string) => sayUndo(message, hand.undo, watchChordTracks)
  const openAt = useLatestCallback((place: ChordPlace, typed?: string) => {
    setPicked(place)
    const tile = document.querySelector(tileAt(place))
    if (tile) standAt(tile)
    const box = tile?.getBoundingClientRect()
    const aside = box && box.left + box.width / 2 < window.innerWidth / 2 ? 'end' : 'start'
    setOpened(typed === undefined ? { place, aside } : { place, aside, typed })
    const held = shown.sections[place.section]
    const now = held ? sectionChords(held)[place.index]?.chord : undefined
    const read = typed === undefined ? null : chordOf(typed, now)
    if (read) {
      if (!now || printedChord(now) !== printedChord(read))
        inSection(place.section, (each) => setChord(each, place.index, read))
      hear(read)
    }
  })
  const removeAt = useLatestCallback((place: ChordPlace) => {
    const gone = chordAt(shown, place)
    if (!gone) return
    inSection(place.section, (section) => removeChord(section, place.index))
    setOpened(null)
    setPicked(null)
    undoable(t('chordPlayer.deleted', { chord: printedChord(gone.chord) }))
  })
  const resizeAt = useLatestCallback((place: ChordPlace, beats: number) =>
    inSection(place.section, (section) => resizeChord(section, place.index, beats)),
  )
  const addTo = useLatestCallback((section: number, typed?: string) => {
    const held = shown.sections[section]
    const chords = held ? sectionChords(held) : []
    const read = typed === undefined ? null : chordOf(typed, chords.at(-1)?.chord)
    const last = read ??
      chords.at(-1)?.chord ?? {
        root: shown.key.tonic,
        quality: shown.key.minor ? 'min' : 'maj',
      }
    inSection(section, (each) => insertChord(each, sectionChords(each).length, last, meter))
    setPicked({ section, index: chords.length })
  })
  const playAt = useLatestCallback((place: ChordPlace) => {
    if (playing) return band.toggle()
    setPicked(place)
    band.toggle(place)
  })
  const moveTo = (from: ChordPlace, to: ChordPlace): ChordPlace => {
    const { place } = moveChordAcross(shown, from, to)
    hand.editShown((sheet) => moveChordAcross(sheet, from, to).sheet)
    setPicked(place)
    return place
  }
  const dropChord = ({ section, index }: ChordPlace, chord: Chord) => {
    const held = shown.sections[section]
    if (!held) return
    const at = Math.min(index, sectionChords(held).length)
    const landed = sectionChords(insertChord(held, at, chord, meter))
    inSection(section, (each) => insertChord(each, at, chord, meter))
    setPicked({ section, index: landed.findIndex((each) => each.chord === chord) })
  }
  const moveBy = useLatestCallback((place: ChordPlace, step: -1 | 1) => {
    const to = nextPlace(shown, place, step)
    if (!to) return
    const landed = moveTo(place, to)
    requestAnimationFrame(() => elementIn(document, tileAt(landed), HTMLElement)?.focus())
  })
  const acts = useMemo<ChartActs>(
    () => ({
      open: openAt,
      select: setPicked,
      remove: removeAt,
      resize: resizeAt,
      play: playAt,
      move: moveBy,
      add: addTo,
    }),
    [openAt, setPicked, removeAt, resizeAt, playAt, moveBy, addTo],
  )
  const changeSection = useLatestCallback(
    (index: number, change: Partial<Pick<SheetSection, 'kind' | 'repeats' | 'variation'>>) =>
      inSection(index, (each) => ({ ...each, ...change })),
  )
  const writeChord = (chord: Chord) => {
    const last = shown.sections.length - 1
    const section = shown.sections[last]
    if (!section) return
    setAdded({ section: last, index: sectionChords(section).length })
    inSection(last, (each) => insertChord(each, sectionChords(each).length, chord, meter))
  }
  const addKeyChord = (chord: Chord) => {
    hear(chord)
    if (!playing && picked && chordAt(shown, picked)) {
      inSection(picked.section, (each) => setChord(each, picked.index, chord))
      return
    }
    writeChord(chord)
  }
  const duplicateAt = useLatestCallback((index: number) => {
    hand.edit((sheet) => duplicateSection(sheet, index))
    say(t('chordPlayer.sectionDuplicated'))
  })
  const transposeAt = useLatestCallback((index: number, semitones: number) =>
    inSection(index, (each) => transposeSection(each, semitones)),
  )
  const deleteSection = useLatestCallback((index: number) => {
    const section = shown.sections[index]
    if (!section) return
    hand.edit((sheet) => removeSection(sheet, index))
    undoable(t('chordPlayer.sectionDeleted', { name: sectionKindName(section.kind, locale) }))
  })

  return {
    picked,
    added,
    opened,
    pick: setPicked,
    close: () => setOpened(null),
    acts,
    inSection,
    moveTo,
    dropChord,
    changeSection,
    duplicateSection: duplicateAt,
    transposeSection: transposeAt,
    deleteSection,
    addKeyChord,
    writeChord,
    hear,
    undoable,
  }
}
