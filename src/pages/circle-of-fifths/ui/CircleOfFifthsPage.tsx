import { Button, PlayButton, ScreenHeader, Toolbar, ScaleIcon } from '@piano/ui'
import { cn, unbroken, useKeyName } from '@piano/ui/lib'
import { Link, useSearch } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { isMidiConnected, useMidiChord, useMidiConnection } from '@/features/playback'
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
import { usePlayback, usePlayhead } from '@/shared/lib/services'
import { playedKey } from '../model/played-key'
import { KeyWheel } from './KeyWheel'

export interface CircleView {
  readonly key?: KeyParam
}

const C_MAJOR: Key = { tonic: note('C'), minor: false }
const WALK_TEMPO = 96
const WALK = 'walk'
const WALK_ONSETS = Array.from({ length: 7 }, (_, place) => (place * 2 * 60) / WALK_TEMPO)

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
  const walking = playback.playing === WALK
  const reached = usePlayhead(walking ? playback.handle : null, WALK_ONSETS)
  const sounding = reached === null ? undefined : chords[reached]
  const walk = () =>
    playback.toggle(WALK, () =>
      walkSounds(
        chords.map((chord) => chord.keys),
        { arpeggio: false, tempo: WALK_TEMPO },
      ),
    )
  const choose = (chosen: Key) => {
    if (walking) walk()
    change({ key: keyParam(chosen) })
  }
  const connected = isMidiConnected(useMidiConnection().connection)
  useMidiChord((keys) => {
    const played = playedKey(keys)
    if (played) choose(played)
  })
  return (
    <div className="flex min-h-screen-free flex-col">
      <ScreenHeader title={title} back />
      <div className="mx-auto -mb-1.5 flex w-full max-w-3xl flex-1 flex-col items-center justify-center gap-4 pt-6 text-center lg:mb-1 lg:pt-2">
        <KeyWheel label={t('practice:tools.circle.label')} value={key} onChoose={choose}>
          <h2
            aria-live="polite"
            className="max-w-[34cqw] text-xl large-text:text-[6cqw] font-semibold tracking-title text-balance landscape-phone:text-lg lg:text-3xl"
          >
            {unbroken(name(key)).replaceAll('\u00a0', ' ')}
          </h2>
          <p className="grid max-w-[30cqw] place-items-center text-sm leading-tight text-balance text-muted-foreground *:col-start-1 *:row-start-1 narrow-phone:text-xs large-text:text-[4cqw] landscape-phone:text-xs">
            <span className={cn(sounding && 'invisible')}>{signature}</span>
            {sounding ? (
              <span className="font-semibold whitespace-nowrap text-foreground">
                {sounding.symbol} · {sounding.numeral}
              </span>
            ) : null}
          </p>
        </KeyWheel>
        {connected ? (
          <p className="text-sm text-pretty text-muted-foreground">
            {t('practice:tools.circle.playIt')}
          </p>
        ) : null}
        <p className="sr-only">{t('practice:tools.circle.majors')}</p>
      </div>
      <Toolbar at="page" label={title}>
        <PlayButton label={t('practice:tools.circle.playAll')} playing={walking} onPlay={walk} />
        <Button
          icon={ScaleIcon}
          render={
            <Link
              to="/practice/scales"
              search={{
                root: noteParam(key.tonic),
                kind: key.minor ? 'natural' : 'major',
              }}
            />
          }
          label={t('practice:tools.circle.open')}
        >
          {t('practice:tools.circle.openShort')}
        </Button>
      </Toolbar>
    </div>
  )
}
