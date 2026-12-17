import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { useKeyName } from '@/shared/i18n'
import {
  numeralChord,
  parseNumerals,
  printedChord,
  type Key,
  type KeyWalk,
} from '@/shared/lib/music'
import { Group, PlayTile, Row } from '@/shared/ui'
import type { InPlayer } from '../model/progressions-view'
import { walkPreview } from '../model/walk-preview'

const PAGE_WALKS: readonly KeyWalk[] = [
  'semitones-up',
  'semitones-down',
  'tones-up',
  'fifths',
  'minor-thirds',
]

export function ProgressionPractice({ musicKey, inPlayer }: { musicKey: Key; inPlayer: InPlayer }) {
  const { t } = useTranslation(['practice', 'player'])
  const numerals = parseNumerals(inPlayer.p) ?? []
  const size = inPlayer.chordSize ?? 'triads'
  const keyName = useKeyName()
  const chords = numerals.map((numeral) => printedChord(numeralChord(numeral, musicKey, size)))
  return new Set(numerals.map((numeral) => numeral.degree)).size < 2 ? null : (
    <Group tag="h3" list title={t('practice:progressions.practiseRows')}>
      <li>
        <Row
          as="link"
          size="place"
          lead={<PlayTile />}
          title={t('practice:progressions.inKeyRow', { key: keyName(musicKey) })}
          detail={t('practice:progressions.roundAndRound', { chords: chords.join(' ') })}
          render={<Link to="/play/progression" search={inPlayer} />}
        />
      </li>
      {PAGE_WALKS.map((walk) => (
        <li key={walk}>
          <Row
            as="link"
            size="place"
            lead={<PlayTile />}
            title={t(`player:keyWalk.${walk}`)}
            detail={walkPreview(numerals, musicKey, walk, size)}
            render={<Link to="/play/progression" search={{ ...inPlayer, walk }} />}
          />
        </li>
      ))}
    </Group>
  )
}
