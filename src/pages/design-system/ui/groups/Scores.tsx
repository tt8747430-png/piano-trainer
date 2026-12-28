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
const HERE = written(() => null, '() => null')

const STILL = false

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
        <Show wide>
          <div className="relative h-24">
            <ScoreMark kind="loop" box={{ left: 24, width: 160, top: 12, height: 72 }} />
          </div>
        </Show>
      </Specimen>
      <Specimen name="LoopGrip">
        <Live start={0} wide>
          {(bar, set) => (
            <div className="relative h-24">
              <LoopGrip
                end="start"
                bar={bar}
                bars={[{}, {}]}
                pickup={false}
                min={0}
                max={1}
                barAt={HERE}
                style={{ left: 48, top: 12, height: 72 }}
                onMove={set}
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
      <Specimen name="RunRecord">
        <Show title={t('shows.newBest')} wide>
          <RunRecord accuracy={94} best={88} attempt={3} />
        </Show>
        <Show title={t('shows.belowBest')} wide>
          <RunRecord accuracy={80} best={88} attempt={4} />
        </Show>
      </Specimen>
      <Specimen name="CoverTile">
        <Show>
          <CoverTile look={{ picture: 'piano', paint: 'sky' }} large />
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
