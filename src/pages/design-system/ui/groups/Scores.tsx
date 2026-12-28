import { type ComponentProps } from 'react'
import { midi, parseNumerals } from '@piano/music'
import { Music } from 'lucide-react'
import {} from '@piano/ui'
import {
  ScoreEditHandle,
  LazyScoreView,
  LoopHandle,
  PageCanvas,
  PhoneScorePaper,
  RunLegend,
  RunSummary,
  ScoreSkeleton,
  ScoreCredits,
  ScorePaper,
  ScoreTitle,
  CoverFields,
  type CoverLook,
  ItemPicture,
  OpeningNotes,
  type Opening,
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

const nothing = () => undefined
const LINE = 'I vi IV V'
const TILE = written(
  { kind: 'functions' as const, chords: [...(parseNumerals(LINE) ?? [])], minor: false },
  `{ kind: 'functions', chords: parseNumerals('${LINE}') ?? [], minor: false }`,
  parseNumerals,
)
const OPENING = [-2, 0, 2, 4, 1]
const OPENINGS = [OPENING, [0, 1, 0, 1, 0], [4, 2, 0, -2, -4], [-3, 0, 2, 0, 3]]
const CHORD_BARS = [['C'], ['Am'], ['F', 'G']]
const LOOK: CoverLook = { picture: 'piano', paint: 'sky' }
const TUNE: Opening = {
  clef: 'treble',
  onsets: [-6, -4, -2, 1, -2, -4].map((step, at) => ({
    heads: [{ step, accidental: 0 }],
    quarters: at < 4 ? 0.5 : 1,
    bar: 0,
    beam: Math.floor(at / 4),
  })),
}
const SEVENTHS: Opening = {
  clef: 'treble',
  onsets: [-1, 0].map((third, bar) => ({
    heads: [
      { step: -6, accidental: 0 },
      { step: -4, accidental: third === 0 ? 0 : -1 },
      { step: -2, accidental: 0 },
      { step: 0, accidental: third === 0 ? 0 : -1 },
    ],
    quarters: 4,
    bar,
    beam: 0,
  })),
}
const RUN_CHORDS: RunShown['chords'] = [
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

const RUN: Omit<RunShown, 'title'> = {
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
        <Show wide title={t('shows.loading')}>
          <ScoreSkeleton systems={1} staves={2} />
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
      <Specimen name="LoopHandle">
        <Live start={{ from: 1, to: 2 }} wide>
          {(loop, set) => (
            <div
              className="relative mx-auto grid h-18 grid-cols-4 divide-x divide-border border-x border-border"
              style={{ width: BAR * LOOPED.length }}
            >
              <LoopHandle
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
              <LoopHandle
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
      <Specimen name="ScorePaper">
        <Show wide>
          <ScorePaper
            number={1}
            filled={false}
            gap={24}
            blocks={[
              { key: 'title', content: <ScoreTitle title={t('words.song')} place="page" /> },
              { key: 'music', content: music },
            ]}
          />
        </Show>
      </Specimen>
      <Specimen name="PhoneScorePaper">
        <Show wide>
          <PhoneScorePaper label={t('words.song')} foot="1">
            {music}
          </PhoneScorePaper>
        </Show>
      </Specimen>
      <Specimen name="PageCanvas">
        <Show wide>
          <div className="relative h-96">
            <PageCanvas>
              <ScorePaper
                number={1}
                filled={false}
                gap={24}
                blocks={[{ key: 'music', content: music }]}
              />
            </PageCanvas>
          </div>
        </Show>
      </Specimen>
      <Specimen name="ScoreTitle">
        <Show wide title={t('shows.page')}>
          <ScoreTitle title={t('words.song')} place="page" />
        </Show>
        <Show wide title={t('shows.phone')}>
          <ScoreTitle title={t('words.song')} place="phone" />
        </Show>
        <Show wide title={t('shows.lines')}>
          <ScoreTitle title={t('words.song')} place="lines" />
        </Show>
        <Show wide title={t('shows.movement')}>
          <ScoreTitle title={t('words.movement')} place="movement" />
        </Show>
      </Specimen>
      <Specimen name="ScoreCredits">
        <Show wide title={t('shows.page')}>
          <ScoreCredits credits={credits} place="page" />
        </Show>
        <Show wide title={t('shows.phone')}>
          <ScoreCredits credits={credits} place="phone" />
        </Show>
        <Show wide title={t('shows.lines')}>
          <ScoreCredits credits={credits} place="lines" />
        </Show>
        <Show wide title={t('shows.end')}>
          <ScoreCredits place="end" text="Fine" />
        </Show>
      </Specimen>
      <Specimen name="ScoreEditHandle">
        <Show>
          <ScoreEditHandle kind="end" />
          <ScoreEditHandle kind="bend" />
          <ScoreEditHandle kind="stem" />
          <ScoreEditHandle kind="hairpin" />
        </Show>
      </Specimen>
      <Specimen name="RunSummary">
        <Show title={t('shows.newBest')} wide>
          <RunSummary
            title={t('words.song')}
            accuracy={100}
            figures={[
              { figure: '100%', sub: '16 / 16', label: t('shows.accuracy') },
              { figure: '96', label: t('words.tempo') },
            ]}
            record={{ best: 94, attempt: 4 }}
          />
        </Show>
        <Show title={t('shows.goodRun')} wide>
          <RunSummary
            title={t('words.song')}
            accuracy={94}
            figures={[
              { figure: '94%', sub: '15 / 16', label: t('shows.accuracy') },
              { figure: '96', label: t('words.tempo') },
            ]}
            record={{ best: 88, attempt: 3 }}
          />
        </Show>
        <Show title={t('shows.belowBest')} wide>
          <RunSummary
            title={t('words.song')}
            accuracy={60}
            figures={[
              { figure: '60%', sub: '10 / 16', label: t('shows.accuracy') },
              { figure: '96', label: t('words.tempo') },
            ]}
            record={{ best: 88, attempt: 5 }}
          />
        </Show>
      </Specimen>
      <Specimen name="RunLegend">
        <Show>
          <RunLegend
            entries={[
              { mark: 'right', word: t('words.clean') },
              { mark: 'wrong', word: t('words.slip') },
              { mark: 'unsure', word: t('words.pause') },
            ]}
          />
        </Show>
      </Specimen>
      <Specimen name="RunResults">
        <Show wide>
          <RunResults
            run={{ ...RUN, title: t('words.song') }}
            best={88}
            attempt={3}
            onMistakes={nothing}
            onRetry={nothing}
          />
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
      <Specimen name="CoverFields">
        <Live start={LOOK} wide>
          {(look, set) => <CoverFields look={look} onChange={set} />}
        </Live>
        <Live start={LOOK} wide title={t('shows.colourOnly')}>
          {(look, set) => <CoverFields parts="colour" look={look} onChange={set} />}
        </Live>
        <Live start={LOOK} wide title={t('shows.coverColours')}>
          {(look, set) => <CoverFields parts="cover-colour" look={look} onChange={set} />}
        </Live>
      </Specimen>
      <Specimen name="ItemPicture">
        <Show title={t('shows.picture')}>
          <ItemPicture picture={{ kind: 'icon', icon: Music, paint: 'sky' }} size="small" />
          <ItemPicture picture={{ kind: 'icon', icon: Music, paint: 'sky' }} size="table" />
          <ItemPicture picture={{ kind: 'icon', icon: Music, paint: 'sky' }} size="row" />
          <ItemPicture picture={{ kind: 'icon', icon: Music, paint: 'sky' }} size="card" />
          <ItemPicture picture={{ kind: 'icon', icon: Music, paint: 'sky' }} size="head" />
        </Show>
        <Show title={t('shows.text')}>
          <ItemPicture picture={{ kind: 'word', text: '4/4', paint: 'sand' }} size="row" />
        </Show>
        <Show title={t('shows.functions')}>
          <ItemPicture picture={TILE} size="row" />
        </Show>
        <Show title={t('shows.pages')}>
          <ItemPicture picture={{ kind: 'pages', paint: 'grass' }} size="row" />
        </Show>
        <Show title={t('shows.openingNotes')}>
          <ItemPicture picture={{ kind: 'notes', steps: OPENING }} size="card" />
        </Show>
        <Show title={t('shows.openingOnColour')}>
          <ItemPicture picture={{ kind: 'opening', opening: TUNE, paint: 'yellow' }} size="card" />
        </Show>
        <Show title={t('shows.wide')} wide>
          <div className="w-72">
            <ItemPicture
              picture={{ kind: 'chords', bars: CHORD_BARS, paint: 'lilac' }}
              size="wide"
            />
          </div>
        </Show>
        <Show title={t('shows.chords')}>
          <ItemPicture picture={{ kind: 'chords', bars: CHORD_BARS, paint: 'sand' }} size="card" />
        </Show>
        <Show title={t('shows.fourSongs')}>
          <ItemPicture
            picture={{ kind: 'playlist', paint: 'sky', openings: OPENINGS, owner: t('words.song') }}
            size="fill"
            className="w-24"
          />
        </Show>
        <Show title={t('shows.empty')}>
          <ItemPicture picture={{ kind: 'playlist', paint: 'grass', openings: [] }} size="card" />
        </Show>
        <Show title={t('shows.favourites')}>
          <ItemPicture picture={{ kind: 'favourites' }} size="card" />
        </Show>
      </Specimen>
      <Specimen name="OpeningNotes">
        <Show title={t('shows.openingTile')}>
          <span className="size-12 overflow-hidden rounded-control bg-tint-sky-solid text-ink">
            <OpeningNotes opening={TUNE} spaces={9} />
          </span>
        </Show>
        <Show title={t('shows.openingBanner')}>
          <span className="h-33 w-full overflow-hidden rounded-card bg-tint-orange-solid py-4 text-ink">
            <OpeningNotes opening={TUNE} spaces={26} withClef />
          </span>
        </Show>
        <Show title={t('shows.openingChords')}>
          <span className="h-33 w-60 overflow-hidden rounded-card bg-tint-violet-solid py-4 text-ink">
            <OpeningNotes opening={SEVENTHS} spaces={20} withClef />
          </span>
        </Show>
        <Show title={t('shows.openingEmpty')}>
          <span className="size-12 overflow-hidden rounded-control bg-tint-green-solid text-ink">
            <OpeningNotes opening={{ clef: 'treble', onsets: [] }} spaces={9} />
          </span>
        </Show>
      </Specimen>
    </>
  )
}
