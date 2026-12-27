import { useKeyName } from '@piano/ui/lib'
import { ScaleIcon } from '@piano/ui/music'
import { FloatingPieceLink } from '@piano/ui'
import { Link, useSearch } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { useSetSearch } from '@/shared/lib'
import {
  keyFromParam,
  keyParam,
  keyScale,
  keySignature,
  midi,
  note,
  noteName,
  noteParam,
  pitchClassOf,
  scaleChords,
  writtenKey,
  type Key,
  type KeyParam,
} from '@piano/music'
import { walkSounds } from '@/shared/lib/schedule'
import { usePlayback } from '@/shared/lib/services'
import { ToolPage } from '@/widgets/tool-page'
import { KeyWheel } from './KeyWheel'

export interface CircleView {
  readonly key?: KeyParam
}

const C_MAJOR: Key = { tonic: note('C'), minor: false }
const WALK_TEMPO = 96
const WALK = 'walk'

function keyChords(key: Key) {
  return scaleChords(key.tonic, keyScale(key), 3).map((chord) => {
    const root = 48 + pitchClassOf(chord.root)
    return {
      symbol: `${noteName(chord.root)}${chord.suffix}`,
      numeral: chord.roman,
      keys: chord.tones.map((tone) => midi(root + tone.semitones)),
    }
  })
}

export function CircleOfFifthsPage() {
  const { t } = useTranslation(['practice', 'music'])
  const name = useKeyName()
  const view = useSearch({ from: '/shell/practice/circle-of-fifths' })
  const change = useSetSearch<CircleView>()
  const playback = usePlayback<string>()
  const key = view.key ? writtenKey(keyFromParam(view.key)) : C_MAJOR
  const title = t('practice:pages.circleOfFifths')
  const count = keySignature(key)
  const signature =
    count === 0
      ? t('practice:tools.circle.noAccidentals')
      : count > 0
        ? t('practice:tools.circle.sharps', { count })
        : t('practice:tools.circle.flats', { count: -count })
  const chords = keyChords(key)
  return (
    <ToolPage
      title={title}
      play={{
        label: t('practice:tools.circle.playAll'),
        playing: playback.playing === WALK,
        onToggle: () =>
          playback.toggle(WALK, () =>
            walkSounds(
              chords.map((chord) => chord.keys),
              { arpeggio: false, tempo: WALK_TEMPO },
            ),
          ),
      }}
      after={
        <FloatingPieceLink
          label={t('practice:tools.circle.open')}
          caption={t('practice:tools.circle.openShort')}
          render={
            <Link
              to="/practice/scales"
              search={{
                root: noteParam(key.tonic),
                kind: key.minor ? 'natural' : 'major',
              }}
            />
          }
        >
          <ScaleIcon aria-hidden />
        </FloatingPieceLink>
      }
    >
      <KeyWheel
        label={t('practice:tools.circle.label')}
        value={key}
        onChoose={(chosen) => change({ key: keyParam(chosen) })}
      >
        <h2
          aria-live="polite"
          className="max-w-[27cqw] font-display text-2xl large-text:text-[7cqw] leading-[1.05] font-bold tracking-title text-balance landscape-phone:text-xl lg:text-[2.25rem]"
        >
          {name(key)}
        </h2>
        <p className="text-footnote leading-natural text-muted-foreground large-text:max-w-[30cqw] large-text:text-[4cqw] large-text:text-balance landscape-phone:max-w-[30cqw] landscape-phone:text-xs landscape-phone:text-balance lg:text-subhead">
          {signature}
        </p>
      </KeyWheel>
      <p className="sr-only">{t('practice:tools.circle.majors')}</p>
    </ToolPage>
  )
}
