import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { exerciseFor, isArpeggioQuality } from '@/entities/exercise'
import { chordsParam, walkOpening } from '@/features/playback'
import { localText, useKeyName, useLocale } from '@/shared/i18n'
import {
  isInversion,
  isTableQuality,
  noteParam,
  printedNote,
  printedSymbol,
  qualitySuffix,
  spellChord,
  type Chord,
  type Key,
} from '@/shared/lib/music'
import { PractiseRow, PractiseRows } from '@/shared/ui'
import {
  chordChanges,
  diatonically,
  overTheRootDrill,
  shuffled,
  walkedLine,
  type ChordDrill,
  type OverTheRootWords,
} from '../model/chord-drills'

const ARPEGGIO = exerciseFor('arpeggio')
const INVERSIONS = exerciseFor('inversions')
const WALKS = ['up', 'fifths'] as const
const OVER_THE_ROOT = { lh: 'r', rh: 'x1' } as const

const progression = (drill: ChordDrill, extra: object = {}) => (
  <Link to="/play/progression" search={{ p: drill.numerals, key: drill.key, ...extra }} />
)

export function ChordPractice({
  chord,
  inversion,
  chords,
  staffKey,
}: {
  chord: Chord
  inversion: number
  chords: readonly Chord[]
  staffKey: Key
}) {
  const { t } = useTranslation('practice')
  const locale = useLocale()
  const keyName = useKeyName()
  const { root, quality } = chord
  const names = spellChord(root, quality).map((tone) => printedNote(tone.note))
  const symbol = printedNote(root) + printedSymbol(qualitySuffix(quality))
  const several = chords.length > 1
  const changes = several ? chordChanges(chords, staffKey) : null
  const handWords: OverTheRootWords = {
    hands: (left, right) => t('overTheRoot.hands', { left, right }),
    next: (line, left) => t('overTheRoot.next', { line, left }),
  }
  const over = several
    ? overTheRootDrill(chords, staffKey, handWords)
    : overTheRootDrill([chord], { tonic: root, minor: false }, handWords)
  const home = several ? null : diatonically(chord)
  const shuffle = several ? shuffled(chords, staffKey) : null
  return (
    <PractiseRows
      title={several ? t('chords.practiseThese') : t('chords.practiseIn', { chord: symbol })}
    >
      {changes ? (
        <PractiseRow
          title={t('chords.changes')}
          detail={changes.line}
          render={progression(changes)}
        />
      ) : null}
      {INVERSIONS && isArpeggioQuality(quality) ? (
        <PractiseRow
          title={localText(INVERSIONS.name, locale)}
          detail={names
            .map((_, at) => [...names.slice(at), ...names.slice(0, at)].join(' '))
            .join(' · ')}
          render={
            <Link
              to="/play/exercise/$exerciseId"
              params={{ exerciseId: INVERSIONS.id }}
              search={{ root: noteParam(root), quality }}
            />
          }
        />
      ) : null}
      {ARPEGGIO && isArpeggioQuality(quality) ? (
        <PractiseRow
          title={localText(ARPEGGIO.name, locale)}
          detail={`${names.join(' ')} ${names[0]} …`}
          render={
            <Link
              to="/play/exercise/$exerciseId"
              params={{ exerciseId: ARPEGGIO.id }}
              search={{ root: noteParam(root), quality }}
            />
          }
        />
      ) : null}
      {over ? (
        <PractiseRow
          title={t('chords.overRoot')}
          detail={over.line}
          render={progression(over, OVER_THE_ROOT)}
        />
      ) : null}
      {several && changes
        ? WALKS.map((direction) => (
            <PractiseRow
              key={direction}
              title={t(direction === 'up' ? 'chords.chromatic' : 'chords.fifths')}
              detail={walkedLine(chords, direction === 'up' ? 1 : 5)}
              render={progression(changes, {
                walk: direction === 'up' ? 'semitones-up' : 'fifths',
              })}
            />
          ))
        : isTableQuality(quality)
          ? WALKS.map((direction) => (
              <PractiseRow
                key={direction}
                title={t(direction === 'up' ? 'chords.chromatic' : 'chords.fifths')}
                detail={walkOpening(root, quality, direction)}
                render={
                  <Link
                    to="/play/chromatic"
                    search={{
                      chords: chordsParam([quality]),
                      root: noteParam(root),
                      direction,
                      ...(isInversion(inversion) ? { inversion } : {}),
                      nearest: false,
                    }}
                  />
                }
              />
            ))
          : null}
      {home ? (
        <PractiseRow
          title={t('chords.diatonically', { key: keyName(home.home) })}
          detail={home.line}
          render={progression(home)}
        />
      ) : null}
      {shuffle ? (
        <PractiseRow
          title={t('chords.shuffle')}
          detail={shuffle.line}
          render={progression(shuffle)}
        />
      ) : null}
    </PractiseRows>
  )
}
