import { type ComponentProps } from 'react'
import { midi, parseNumerals } from '@piano/music'
import { Music } from 'lucide-react'
import { PlayButton } from '@piano/ui'
import {
  AnswerHead,
  CoverTile,
  EditHandle,
  HandleShape,
  LazyScoreView,
  LoopGrip,
  MovementHeading,
  PageCanvas,
  PageCredits,
  PhoneScorePage,
  RunHero,
  ScoreSkeleton,
  SheetCredits,
  SheetEndText,
  SheetPage,
  SheetPill,
  SheetTitle,
  SongPreviewSkeleton,
  StaffAndPlay,
  StaffLines,
  RunRecord,
  PlaylistCover,
  OpeningCover,
  LookFields,
  type CoverLook,
  IncipitStaff,
  LibraryTile,
  RunStaff,
  MistakesButton,
  PatternRoll,
  type RollNote,
  RunResults,
  type RunShown,
  TakeRoll,
} from '@piano/ui/music'
import { Playhead, ScoreMark, ScoreView, type ScoreLayout } from '@piano/ui/score'
import { useTranslation } from 'react-i18next'
import { written } from '../../model/code-of'
import { Live, Show, Specimen } from '../Specimen'
import { SCORE } from './example-score'

const playhead = written(
  (layout: ScoreLayout) => <Playhead layout={layout} tick={0} />,
  '(layout) => <Playhead layout={layout} tick={0} />',
  Playhead,
)

const STILL = false

const nothing = () => undefined
const LINE = 'I vi IV V'
const TILE = written(
  { chords: [...(parseNumerals(LINE) ?? [])], minor: false },
  `{ chords: parseNumerals('${LINE}') ?? [], minor: false }`,
  parseNumerals,
)
const OPENING = [-2, 0, 2, 4, 1]
const OPENINGS = [OPENING, [0, 1, 0, 1, 0], [4, 2, 0, -2, -4], [-3, 0, 2, 0, 3]]
const CHORD_BARS = [['C'], ['Am'], ['F', 'G']]
const LOOK: CoverLook = { picture: 'piano', paint: 'sky' }
const RUN_CHORDS: ComponentProps<typeof RunStaff>['chords'] = [
  [
    { step: 0, accidental: 0 },
    { step: 2, accidental: 0 },
    { step: 4, accidental: 0 },
  ],
  [
    { step: 1, accidental: 0 },
    { step: 3, accidental: 1 },
    { step: 5, accidental: 0 },
  ],
]
const ROLL: readonly RollNote[] = [
  ...[64, 67, 72, 67].map((key, beat) => ({
    at: beat,
    duration: 1,
    midi: midi(key),
    part: 'rh' as const,
  })),
  ...[48, 55].map((key, half) => ({
    at: half * 2,
    duration: 2,
    midi: midi(key),
    part: 'lh' as const,
  })),
]

const RUN: RunShown = {
  title: 'Für Elise',
  tempo: 72,
  accuracy: 75,
  steps: ['clean', 'slip', 'pause', 'clean'],
  chords: [...RUN_CHORDS, ...RUN_CHORDS],
}
const SPLIT = midi(60)
const TAKE: ComponentProps<typeof TakeRoll>['take'] = {
  notes: [64, 67, 72, 67, 48, 55].map((key, at) => ({
    midi: midi(key),
    at: (at % 4) * 1000,
    held: 900,
  })),
  bars: [0, 2000, 4000],
  length: 4000,
  fromBar: 1,
  tempo: 60,
}
const CLOCK = written(() => 0, '() => audio.currentTime')

const BAR = 88
const LOOPED = [{}, {}, {}, {}]
const barUnder = written((x: number, _y: number, grip: HTMLElement) => {
  const from = grip.parentElement?.getBoundingClientRect().left ?? 0
  return Math.min(LOOPED.length - 1, Math.max(0, Math.floor((x - from) / BAR)))
}, 'barUnder')
const gripAt = (left: number) => ({ left, top: 0, height: 72 })

export function Scores() {
  const { t } = useTranslation('design')
  const credits = { composer: t('words.composer'), subtitle: t('words.bagatelle') }
  const music = <LazyScoreView score={SCORE} staff="treble" />
  return (
    <>
      <Specimen name="ScoreView">
        <Show wide>
          <ScoreView score={SCORE} scale={1} fingers={false} staff="treble" />
        </Show>
      </Specimen>
      <Specimen name="LazyScoreView">
        <Show wide>{music}</Show>
      </Specimen>
      <Specimen name="Playhead">
        <Show wide>
          <LazyScoreView score={SCORE} staff="treble">
            {playhead}
          </LazyScoreView>
        </Show>
      </Specimen>
      <Specimen name="ScoreMark">
        {(['loop', 'band', 'line', 'playhead'] as const).map((kind) => (
          <Show key={kind} wide title={t(`kinds.${kind}`)}>
            <div className="relative h-24">
              <ScoreMark
                kind={kind}
                box={{
                  left: 24,
                  top: 12,
                  height: 72,
                  ...(kind === 'loop' || kind === 'band' ? { width: 160 } : {}),
                }}
              />
            </div>
          </Show>
        ))}
      </Specimen>
      <Specimen name="LoopGrip">
        <Live start={{ from: 1, to: 2 }} wide>
          {(loop, set) => (
            <div
              className="relative mx-auto grid h-18 grid-cols-4 divide-x divide-border border-x border-border"
              style={{ width: BAR * LOOPED.length }}
            >
              <LoopGrip
                end="start"
                bar={loop.from}
                bars={LOOPED}
                pickup={false}
                min={0}
                max={loop.to}
                barAt={barUnder}
                style={gripAt(loop.from * BAR)}
                onMove={(from) => set({ ...loop, from })}
              />
              <LoopGrip
                end="end"
                bar={loop.to}
                bars={LOOPED}
                pickup={false}
                min={loop.from}
                max={LOOPED.length - 1}
                barAt={barUnder}
                style={gripAt((loop.to + 1) * BAR)}
                onMove={(to) => set({ ...loop, to })}
              />
              <ScoreMark
                kind="loop"
                box={{
                  left: loop.from * BAR,
                  width: (loop.to - loop.from + 1) * BAR,
                  top: 0,
                  height: 72,
                }}
              />
            </div>
          )}
        </Live>
      </Specimen>
      <Specimen name="ScoreSkeleton">
        <Show wide>
          <ScoreSkeleton systems={1} staves={2} />
        </Show>
      </Specimen>
      <Specimen name="SheetPage">
        <Show wide>
          <SheetPage
            number={1}
            filled={false}
            gap={24}
            blocks={[
              { key: 'title', content: <SheetTitle title={t('words.song')} place="page" /> },
              { key: 'music', content: music },
            ]}
          />
        </Show>
      </Specimen>
      <Specimen name="PhoneScorePage">
        <Show wide>
          <PhoneScorePage label={t('words.song')} foot="1">
            {music}
          </PhoneScorePage>
        </Show>
      </Specimen>
      <Specimen name="PageCanvas">
        <Show wide>
          <div className="relative h-96">
            <PageCanvas>
              <SheetPage
                number={1}
                filled={false}
                gap={24}
                blocks={[{ key: 'music', content: music }]}
              />
            </PageCanvas>
          </div>
        </Show>
      </Specimen>
      <Specimen name="SheetPill">
        <Live start={STILL} wide>
          {(playing, set) => (
            <div className="relative h-24">
              <SheetPill>
                <PlayButton
                  label={t('words.listen')}
                  playing={playing}
                  onClick={() => set(!playing)}
                />
              </SheetPill>
            </div>
          )}
        </Live>
      </Specimen>
      <Specimen name="SheetTitle">
        <Show wide>
          <SheetTitle title={t('words.song')} place="page" />
        </Show>
      </Specimen>
      <Specimen name="MovementHeading">
        <Show wide>
          <MovementHeading name="Poco moto" />
        </Show>
      </Specimen>
      <Specimen name="PageCredits">
        <Show wide>
          <PageCredits credits={credits} />
        </Show>
      </Specimen>
      <Specimen name="SheetCredits">
        <Show wide>
          <SheetCredits credits={credits} />
        </Show>
      </Specimen>
      <Specimen name="SheetEndText">
        <Show wide>
          <SheetEndText text="Fine" />
        </Show>
      </Specimen>
      <Specimen name="EditHandle">
        <Show>
          <EditHandle kind="end" />
          <EditHandle kind="bend" />
          <EditHandle kind="stem" />
          <EditHandle kind="hairpin" />
        </Show>
      </Specimen>
      <Specimen name="HandleShape">
        <Show>
          <svg aria-hidden viewBox="0 0 48 48" className="size-12">
            <HandleShape kind="end" x={24} y={24} />
          </svg>
        </Show>
      </Specimen>
      <Specimen name="AnswerHead">
        <Show>
          <svg aria-hidden viewBox="0 0 120 82" width={240}>
            <StaffLines width={120} />
            <AnswerHead x={30} y={40} verdict="right" />
            <AnswerHead x={60} y={32} verdict="wrong" />
            <AnswerHead x={90} y={24} verdict="shown" />
          </svg>
        </Show>
      </Specimen>
      <Specimen name="StaffAndPlay">
        <Live start={STILL} wide>
          {(playing, set) => (
            <StaffAndPlay
              play={
                <PlayButton
                  label={t('words.listen')}
                  playing={playing}
                  onClick={() => set(!playing)}
                />
              }
            >
              {music}
            </StaffAndPlay>
          )}
        </Live>
      </Specimen>
      <Specimen name="RunHero">
        <Show wide>
          <RunHero accuracy={94} title={t('words.song')} />
        </Show>
      </Specimen>
      <Specimen name="RunResults">
        <Show wide>
          <RunResults run={RUN} best={88} attempt={3} onMistakes={nothing} onRetry={nothing} />
        </Show>
      </Specimen>
      <Specimen name="RunRecord">
        <Show title={t('shows.newBest')} wide>
          <RunRecord accuracy={94} best={88} attempt={3} />
        </Show>
        <Show title={t('shows.belowBest')} wide>
          <RunRecord accuracy={80} best={88} attempt={4} />
        </Show>
      </Specimen>
      <Specimen name="RunStaff">
        <Show>
          <RunStaff chords={RUN_CHORDS} width={280} scale={1} />
        </Show>
      </Specimen>
      <Specimen name="MistakesButton">
        <Show wide>
          <MistakesButton names={['F♯', 'B♭']} count={5} onStart={nothing} className="max-w-90" />
        </Show>
      </Specimen>
      <Specimen name="PatternRoll">
        <Show wide>
          <PatternRoll notes={ROLL} meter="4/4" bars={1} label={t('words.hands')} />
        </Show>
      </Specimen>
      <Specimen name="TakeRoll">
        <Live start={SPLIT} wide>
          {(split, set) => (
            <TakeRoll
              take={TAKE}
              pickup={false}
              playing={null}
              now={CLOCK}
              onPlayFrom={nothing}
              bars
              split={{ key: split, onChange: set }}
              className="h-40"
            />
          )}
        </Live>
      </Specimen>
      <Specimen name="CoverTile">
        <Show>
          <CoverTile paint="sky" large />
          <CoverTile paint="grass" large />
          <CoverTile paint="lilac" />
        </Show>
      </Specimen>
      <Specimen name="PlaylistCover">
        <Show title={t('shows.fourSongs')}>
          <PlaylistCover paint="sky" openings={OPENINGS} className="size-24" />
        </Show>
        <Show title={t('shows.empty')}>
          <PlaylistCover paint="grass" className="size-24" />
        </Show>
        <Show title={t('shows.favourites')}>
          <PlaylistCover paint="heart" className="size-24" />
        </Show>
      </Specimen>
      <Specimen name="OpeningCover">
        <Show title={t('shows.wide')} wide>
          <OpeningCover bars={CHORD_BARS} paint="lilac" className="w-72 rounded-thumb" />
        </Show>
        <Show title={t('shows.tile')}>
          <OpeningCover bars={CHORD_BARS} paint="sand" tile className="size-20 rounded-thumb" />
        </Show>
      </Specimen>
      <Specimen name="LookFields">
        <Live start={LOOK} wide>
          {(look, set) => <LookFields look={look} onChange={set} />}
        </Live>
      </Specimen>
      <Specimen name="IncipitStaff">
        <Show>
          <IncipitStaff steps={OPENING} className="size-14 rounded-control" />
        </Show>
      </Specimen>
      <Specimen name="LibraryTile">
        <Show title={t('shows.chords')}>
          <LibraryTile picture={TILE} />
        </Show>
        <Show title={t('shows.picture')}>
          <LibraryTile picture={{ icon: Music, paint: 'sky' }} />
        </Show>
        <Show title={t('shows.text')}>
          <LibraryTile picture={{ text: '4/4', paint: 'sand' }} />
        </Show>
      </Specimen>
      <Specimen name="SongPreviewSkeleton">
        <Show wide>
          <SongPreviewSkeleton />
        </Show>
      </Specimen>
    </>
  )
}
