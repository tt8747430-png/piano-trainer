import { Play } from 'lucide-react'
import { useKeyName, useLocale, useNoteSpelling } from '@piano/ui/lib'
import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { exerciseFor, isArpeggioQuality } from '@/entities/exercise'
import { chordsParam, walkOpening } from '@/features/playback'
import { localText } from '@/shared/i18n'
import {
  isInversion,
  isTableQuality,
  noteParam,
  spellChord,
  type Chord,
  type Key,
} from '@piano/music'
import { Group, Row, IconTile } from '@piano/ui'
import {
  chordChanges,
  diatonically,
  overTheRootDrill,
  shuffled,
  walkedLine,
  type ChordDrill,
  type OverTheRootWords,
} from '../model/chord-drills'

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
  const spell = useNoteSpelling()
  const { root, quality } = chord
  const arpeggio = exerciseFor('arpeggio')
  const inversions = exerciseFor('inversions')
  const names = spellChord(root, quality).map((tone) => spell(tone.note))
  const several = chords.length > 1
  const changes = several ? chordChanges(chords, staffKey) : null
  const handWords: OverTheRootWords = {
    hands: (left, right) => t('overTheRoot.hands', { left, right }),
    next: (line, left) => t('overTheRoot.next', { line, left }),
    spell,
  }
  const over = several
    ? overTheRootDrill(chords, staffKey, handWords)
    : overTheRootDrill([chord], { tonic: root, minor: false }, handWords)
  const home = several ? null : diatonically(chord)
  const shuffle = several ? shuffled(chords, staffKey) : null
  return (
    <Group tag="h3" list title={several ? t('chords.practiseThese') : t('practiseInPlayer')}>
      {changes ? (
        <li>
          <Row
            as="link"
            size="place"
            lead={<IconTile icon={Play} paint="yellow" size="medium" />}
            title={t('chords.changes')}
            detail={changes.line}
            render={progression(changes)}
          />
        </li>
      ) : null}
      {inversions && isArpeggioQuality(quality) ? (
        <li>
          <Row
            as="link"
            size="place"
            lead={<IconTile icon={Play} paint="yellow" size="medium" />}
            title={localText(inversions.name, locale)}
            detail={names
              .map((_, at) => [...names.slice(at), ...names.slice(0, at)].join(' '))
              .join(' · ')}
            render={
              <Link
                to="/play/exercise/$exerciseId"
                params={{ exerciseId: inversions.id }}
                search={{ root: noteParam(root), quality }}
              />
            }
          />
        </li>
      ) : null}
      {arpeggio && isArpeggioQuality(quality) ? (
        <li>
          <Row
            as="link"
            size="place"
            lead={<IconTile icon={Play} paint="yellow" size="medium" />}
            title={localText(arpeggio.name, locale)}
            detail={`${names.join(' ')} ${names[0]} …`}
            render={
              <Link
                to="/play/exercise/$exerciseId"
                params={{ exerciseId: arpeggio.id }}
                search={{ root: noteParam(root), quality }}
              />
            }
          />
        </li>
      ) : null}
      {over ? (
        <li>
          <Row
            as="link"
            size="place"
            lead={<IconTile icon={Play} paint="yellow" size="medium" />}
            title={t('chords.overRoot')}
            detail={over.line}
            render={progression(over, OVER_THE_ROOT)}
          />
        </li>
      ) : null}
      {several && changes
        ? WALKS.map((direction) => (
            <li key={direction}>
              <Row
                as="link"
                size="place"
                lead={<IconTile icon={Play} paint="yellow" size="medium" />}
                title={t(direction === 'up' ? 'chords.chromatic' : 'chords.fifths')}
                detail={walkedLine(chords, direction === 'up' ? 1 : 5)}
                render={progression(changes, {
                  walk: direction === 'up' ? 'semitones-up' : 'fifths',
                })}
              />
            </li>
          ))
        : isTableQuality(quality)
          ? WALKS.map((direction) => (
              <li key={direction}>
                <Row
                  as="link"
                  size="place"
                  lead={<IconTile icon={Play} paint="yellow" size="medium" />}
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
              </li>
            ))
          : null}
      {home ? (
        <li>
          <Row
            as="link"
            size="place"
            lead={<IconTile icon={Play} paint="yellow" size="medium" />}
            title={t('chords.diatonically', { key: keyName(home.home) })}
            detail={home.line}
            render={progression(home)}
          />
        </li>
      ) : null}
      {shuffle ? (
        <li>
          <Row
            as="link"
            size="place"
            lead={<IconTile icon={Play} paint="yellow" size="medium" />}
            title={t('chords.shuffle')}
            detail={shuffle.line}
            render={progression(shuffle)}
          />
        </li>
      ) : null}
    </Group>
  )
}
