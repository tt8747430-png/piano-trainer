import { pageFormat } from '@/entities/piece'
import { useRef, useState } from 'react'
import { midi } from '@piano/music'
import {
  NoteRoll,
  type Roll,
  RunSummary,
  ScorePaper,
  ScoreSkeleton,
  ScoreText,
  ScoreView,
  useSongRun,
} from '@piano/ui/music'
import type { ScoreLayout, ScoreMark } from '@piano/ui/score'
import { useTranslation } from 'react-i18next'
import { declaration, written } from '../../model/code-of'
import { Live, Show, Specimen } from '../Specimen'
import { SCORE } from './example-score'

const nothing = () => undefined
const RUN_CHORDS = [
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
] as const
const HANDS: Roll = {
  notes: [
    ...[64, 67, 72, 67].map((key, beat) => ({
      midi: midi(key),
      at: beat * 500,
      held: 450,
      hand: 'rh' as const,
    })),
    ...[48, 55].map((key, half) => ({
      midi: midi(key),
      at: half * 1000,
      held: 950,
      hand: 'lh' as const,
    })),
  ],
  bars: [{ at: 0, number: 1 }],
  length: 2000,
}
const RECORDED: Roll = {
  notes: [0, 2000].flatMap((bar) => HANDS.notes.map((note) => ({ ...note, at: note.at + bar }))),
  bars: [
    { at: 0, number: 1 },
    { at: 2000, number: 2 },
  ],
  length: 4000,
}

const STEPS = ['clean', 'slip', 'pause', 'clean'] as const
const RUN = {
  tempo: 72,
  accuracy: 75,
  steps: STEPS,
  chords: [...RUN_CHORDS, ...RUN_CHORDS],
}
const SONG_RUN = declaration('const songRun = useSongRun()', useSongRun)
const SPLIT = midi(60)
const PLAYBACK = {
  playing: null,
  now: written(() => 0, '() => 0'),
  onPlayFrom: nothing,
}
const MARKS = ['loop', 'chosen', 'changed', 'weak', 'caret', 'stop'] as const
const markOf = (kind: ScoreMark['kind']) =>
  written(
    ({ measures, staffTop, staffBottom }: ScoreLayout): readonly ScoreMark[] => [
      {
        kind,
        box: {
          left: measures[0]?.x ?? 0,
          top: staffTop,
          height: staffBottom - staffTop,
          ...(kind === 'caret' || kind === 'stop' ? {} : { width: measures[0]?.width ?? 0 }),
        },
      },
    ],
    `({ measures, staffTop, staffBottom }) => [
  {
    kind: '${kind}',
    box: {
      left: measures[0]?.x ?? 0,
      top: staffTop,
      height: staffBottom - staffTop,${kind === 'caret' || kind === 'stop' ? '' : '\n      width: measures[0]?.width ?? 0,'}
    },
  },
]`,
  )

const PAGE = written(pageFormat(undefined), 'pageFormat(undefined)', pageFormat)
const splitLine = (split: number) =>
  declaration(`const [split, setSplit] = useState(midi(${split}))`, useState, midi)

export function Scores() {
  const { t } = useTranslation('design')
  const songRun = useSongRun()
  const songRunShown = (how: Parameters<typeof songRun>[0]) =>
    written(
      <RunSummary {...songRun(how)} />,
      (print) => `<RunSummary {...songRun(${print(how)})} />`,
      SONG_RUN,
      RunSummary,
    )
  const phone = useRef<HTMLElement>(null)
  const music = <ScoreView score={SCORE} staff="treble" />
  return (
    <>
      <Specimen name="ScoreView">
        <Show wide>{music}</Show>
        <Show wide title={t('kinds.playhead')}>
          <ScoreView score={SCORE} staff="treble" playhead={{ tick: 0, lights: true }} />
        </Show>
        {MARKS.map((kind) => (
          <Show key={kind} wide title={t(`kinds.${kind}`)}>
            <ScoreView score={SCORE} staff="treble" marks={markOf(kind)} />
          </Show>
        ))}
        <Show wide title={t('shows.loading')}>
          <ScoreSkeleton systems={1} staves={2} />
        </Show>
      </Specimen>
      <Specimen name="ScorePaper">
        <Show wide title={t('shows.page')}>
          <div className="relative h-96">
            <ScorePaper
              form="pages"
              page={PAGE}
              gap={24}
              pages={[
                {
                  number: 1,
                  filled: false,
                  blocks: [
                    { key: 'title', content: <ScoreText look="title" text={t('words.song')} /> },
                    { key: 'music', content: music },
                  ],
                },
              ]}
            />
          </div>
        </Show>
        <Show wide title={t('shows.panorama')}>
          <div className="relative h-60">
            <ScorePaper form="panorama">{music}</ScorePaper>
          </div>
        </Show>
        <Show wide title={t('shows.phone')}>
          <ScorePaper form="phone" view={phone} foot="1">
            {music}
          </ScorePaper>
        </Show>
      </Specimen>
      <Specimen name="ScoreText">
        <Show wide title={t('shows.title')}>
          <ScoreText look="title" text={t('words.song')} />
        </Show>
        <Show wide title={t('shows.subtitle')}>
          <ScoreText look="subtitle" text={t('words.bagatelle')} />
        </Show>
        <Show wide title={t('shows.credit')}>
          <ScoreText look="credit" text={t('words.composer')} />
        </Show>
        <Show wide title={t('shows.end')}>
          <ScoreText look="closing" text="Fine" />
        </Show>
        <Live start={t('words.song')} wide title={t('shows.typedInPlace')}>
          {(text: string, set) => (
            <ScoreText look="title" text={text} label={t('shows.title')} onCommit={set} />
          )}
        </Live>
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
        <Show wide title={t('shows.songRun')}>
          {songRunShown({
            run: { ...RUN, title: t('words.song') },
            best: 88,
            attempt: 3,
            onMistakes: nothing,
            onRetry: nothing,
          })}
        </Show>
        <Show wide title={t('shows.songRunBars')}>
          {songRunShown({
            run: { ...RUN, chords: [], title: t('words.song') },
            best: 88,
            fastestClean: 84,
            attempt: 3,
            ownTempo: 92,
            bars: { marks: [], pickup: false, onLoop: nothing },
            onMistakes: nothing,
            onRetry: nothing,
            onListen: nothing,
          })}
        </Show>
      </Specimen>
      <Specimen name="NoteRoll">
        <Show wide>
          <NoteRoll roll={HANDS} beats={4} label={t('words.hands')} className="h-40" />
        </Show>
        <Live start={SPLIT} wide title={t('shows.recording')}>
          {(split, set) => (
            <NoteRoll
              roll={RECORDED}
              playback={PLAYBACK}
              numbered
              split={written(
                { key: split, onChange: set },
                '{ key: split, onChange: setSplit }',
                splitLine(split),
              )}
              className="h-40"
            />
          )}
        </Live>
      </Specimen>
    </>
  )
}
