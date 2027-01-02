import { useLocale, useNoteSpelling, unbroken, SLOT_HOOK } from '@piano/ui/lib'
import { useHandsOptions, MusicPicker } from '@piano/ui/music'
import { useMarkPracticeUsed, usePracticeFavourites } from '@/features/manage-items'
import { Link, useParams, useSearch } from '@tanstack/react-router'
import { Volume2 } from 'lucide-react'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import {
  exerciseChoice,
  exerciseOf,
  isExerciseId,
  exerciseGroupName,
  exerciseShelfName,
  shelfOf,
  tempoKey,
  type Exercise,
  type ExerciseChoice,
} from '@/entities/exercise'
import { selectTempo, useProgress } from '@/entities/progress'
import { Piano, WrittenMusic, arrangeExercise, PianoButton } from '@/features/playback'
import { localText } from '@/shared/i18n'
import { START_PLAYING, useSetSearch } from '@/shared/lib'
import { HANON_NUMBERS, HANON_RHYTHMS } from '@/shared/lib/exercise'
import { keysAround, midiOf, noteParam } from '@piano/music'
import { firstBarsOf } from '@piano/music/notation'
import { TEMPO_RANGE } from '@/shared/lib/schedule'
import {
  Group,
  Row,
  Choice,
  Stepper,
  ScreenHeader,
  Toolbar,
  FavouriteButton,
  Button,
  PlayButton,
} from '@piano/ui'
import { LatestRuns } from '@/widgets/practice-days'
import type { ExercisePageSearch } from '../model/exercise-page-search'
import { firstPosition } from '../model/first-position'

const OPENING_BARS = 4
const TEMPO_STEP = 4

export function ExercisePage() {
  const { exerciseId } = useParams({ from: '/shell/practice/exercises/$exerciseId' })
  return isExerciseId(exerciseId) ? (
    <ExerciseScreen key={exerciseId} exercise={exerciseOf(exerciseId)} />
  ) : null
}

function ExerciseScreen({ exercise }: { exercise: Exercise }) {
  const { t } = useTranslation(['practice', 'player'])
  const spell = useNoteSpelling()
  const favourites = usePracticeFavourites('exercises')
  const handsOptions = useHandsOptions()
  const locale = useLocale()
  useMarkPracticeUsed('exercises', exercise.id)
  const search = useSearch({ from: '/shell/practice/exercises/$exerciseId' })
  const setSearch = useSetSearch<ExercisePageSearch>()
  const { root, tonality, octaves, hanon, rhythm, order, target } = search
  const choice: ExerciseChoice = useMemo(
    () => exerciseChoice(exercise, { root, tonality, octaves, hanon, rhythm }),
    [exercise, root, tonality, octaves, hanon, rhythm],
  )
  const hands = exercise.options.bothHands ? 'both' : (search.hands ?? 'both')
  const performance = useMemo(
    () => arrangeExercise(exercise.drill, choice),
    [exercise.drill, choice],
  )
  const shown = useMemo(
    () =>
      firstPosition(
        performance,
        hands === 'both' ? ['lh', 'rh'] : [hands],
        midiOf(choice.root, 4) % 12,
      ),
    [performance, hands, choice.root],
  )
  const lowest = Math.min(...shown.keys, 60)
  const opening = useMemo(
    () =>
      firstBarsOf(
        {
          ...performance,
          plain: true,
          timeHidden: true,
          notes: performance.notes.filter(({ hand }) => hands === 'both' || hand === hands),
        },
        OPENING_BARS,
      ),
    [performance, hands],
  )
  const shownBars = Math.min(OPENING_BARS, performance.bars.length)
  const group = exerciseGroupName(exercise.group, locale)
  const shelf = shelfOf(exercise.group)
  const reached = useProgress(selectTempo(tempoKey(exercise, choice)))
  const tempo = search.tempo ?? reached ?? exercise.tempo
  const name = exercise.fields.hanon
    ? t('player:exercise.hanon.name', { number: choice.hanon })
    : localText(exercise.name, locale)
  const source = [group, ...(shelf ? [exerciseShelfName(shelf, locale)] : [])]
    .filter((each) => each !== name)
    .join(' · ')
  const musicKey = {
    tonic: choice.root,
    minor: exercise.fields.tonality === true && choice.tonality === 'minor',
  }
  const playSearch = {
    root: noteParam(choice.root),
    ...(exercise.fields.tonality ? { tonality: choice.tonality } : {}),
    ...(exercise.fields.octaves ? { octaves: choice.octaves } : {}),
    ...(exercise.fields.hanon ? { hanon: choice.hanon } : {}),
    ...(exercise.fields.rhythm && choice.rhythm !== 'even' ? { rhythm: choice.rhythm } : {}),
    ...(order ? { order } : {}),
    hands,
    tempo,
    ...(target !== undefined && target > tempo ? { target, speedTraining: true } : {}),
  }
  return (
    <div className="flex flex-col gap-4">
      <ScreenHeader
        title={name}
        titleStyle="on-page"
        back
        settings={
          <>
            <FavouriteButton {...favourites.of(exercise.id)} />
            <PianoButton />
          </>
        }
      />
      <Piano
        {...shown}
        place="page"
        range={keysAround(lowest, [5, Math.max(19, Math.max(...shown.keys) - lowest)], [12, 36])}
      />
      <div className="mx-auto flex w-full flex-col gap-4 lg:max-w-220 lg:gap-6 lg:pt-3">
        <div className="flex flex-col gap-4 lg:gap-6">
          <div className="flex flex-col gap-1">
            <p {...SLOT_HOOK.on('printed-title')} aria-hidden className="subject-title">
              {unbroken(name)}
            </p>
            {source ? (
              <p className="text-sm/tight text-muted-foreground">{unbroken(source)}</p>
            ) : null}
          </div>
          <figure className="staff-card">
            <WrittenMusic size="subject" music={opening} tempo={tempo} shows="notes" />
            {shownBars < performance.bars.length ? (
              <figcaption className="mx-1 text-sm leading-tight text-muted-foreground tabular-nums">
                {t('practice:exercisePage.bars', {
                  last: shownBars,
                  count: performance.bars.length,
                })}
              </figcaption>
            ) : null}
          </figure>
        </div>
        <div className="mt-2 flex flex-col gap-6 lg:mt-0">
          <Group tag="h3" className="min-w-0" title={t('practice:exercisePage.options')}>
            {exercise.fields.hanon ? (
              <Row
                as="static"
                title={t('practice:exercisePage.number')}
                control={
                  <Stepper
                    label={t('practice:exercisePage.number')}
                    value={choice.hanon}
                    min={Math.min(...HANON_NUMBERS)}
                    max={Math.max(...HANON_NUMBERS)}
                    step={1}
                    format={(number) => t('player:exercise.hanon.number', { number })}
                    onChange={(next) =>
                      setSearch({
                        hanon: HANON_NUMBERS.find((number) => number === next),
                        tempo: undefined,
                      })
                    }
                    decrease={t('practice:exercisePage.previous')}
                    increase={t('practice:exercisePage.next')}
                  />
                }
              />
            ) : null}
            {exercise.options.bothHands ? null : (
              <Choice
                field
                options={handsOptions}
                label={t('practice:exercisePage.hands')}
                value={hands}
                onChange={(each) => setSearch({ hands: each })}
              />
            )}
            {exercise.fields.rhythm ? (
              <Choice
                field
                label={t('player:exercise.rhythm.label')}
                value={choice.rhythm}
                options={HANON_RHYTHMS.map((each) => ({
                  value: each,
                  label: t(`player:exercise.rhythm.${each}`),
                }))}
                onChange={(each) => setSearch({ rhythm: each === 'even' ? undefined : each })}
              />
            ) : null}
            {exercise.options.oneKey ? null : (
              <Choice
                field
                label={t('practice:exercisePage.order')}
                value={order ?? 'fifths'}
                options={(['fifths', 'chromatic'] as const).map((each) => ({
                  value: each,
                  label: t(`practice:exercisePage.orders.${each}`),
                }))}
                onChange={(each) => setSearch({ order: each === 'chromatic' ? each : undefined })}
              />
            )}
            {exercise.fields.octaves ? (
              <Choice
                field
                label={t('practice:exercisePage.octaves')}
                value={choice.octaves}
                options={exercise.fields.octaves.map((each) => ({
                  value: each,
                  label: String(each),
                }))}
                onChange={(each) => setSearch({ octaves: each })}
              />
            ) : null}
            <Row
              as="static"
              title={t('practice:exercisePage.tempo')}
              control={
                <Stepper
                  label={t('practice:exercisePage.tempo')}
                  value={tempo}
                  min={TEMPO_RANGE.min}
                  max={TEMPO_RANGE.max}
                  step={TEMPO_STEP}
                  format={(bpm) => t('practice:exercisePage.bpm', { bpm })}
                  onChange={(bpm) => setSearch({ tempo: bpm })}
                  decrease={t('practice:exercisePage.slower')}
                  increase={t('practice:exercisePage.faster')}
                />
              }
            />
            <Row
              as="static"
              title={t('practice:exercisePage.target')}
              control={
                <Stepper
                  label={t('practice:exercisePage.target')}
                  value={Math.max(target ?? tempo, tempo)}
                  min={tempo}
                  max={TEMPO_RANGE.max}
                  step={TEMPO_STEP}
                  format={(bpm) =>
                    bpm > tempo
                      ? t('practice:exercisePage.bpm', { bpm })
                      : t('practice:exercisePage.noTarget')
                  }
                  onChange={(bpm) => setSearch({ target: bpm > tempo ? bpm : undefined })}
                  decrease={t('practice:exercisePage.lowerTarget')}
                  increase={t('practice:exercisePage.raiseTarget')}
                />
              }
            />
          </Group>
          <LatestRuns path={`/play/exercise/${exercise.id}`} inKeys={!exercise.options.oneKey} />
          <Group tag="h3" title={t('practice:exercisePage.how')}>
            <p className="p-4 text-sm text-pretty">{unbroken(localText(exercise.how, locale))}</p>
          </Group>
        </div>
      </div>
      <Toolbar at="page" label={t('practice:transport')}>
        {exercise.options.oneKey ? null : (
          <MusicPicker
            picks="key"
            label={t('practice:exercisePage.key')}
            value={musicKey}
            oneMode={exercise.fields.tonality !== true}
            onChange={(key) =>
              setSearch({
                root: noteParam(key.tonic),
                ...(exercise.fields.tonality ? { tonality: key.minor ? 'minor' : 'major' } : {}),
                tempo: undefined,
              })
            }
            trigger={
              <Button
                aria-haspopup="dialog"
                label={t('practice:exercisePage.keyIs', { key: spell(choice.root) })}
                icon={<>{spell(choice.root)}</>}
              >
                {t('practice:exercisePage.key')}
              </Button>
            }
          />
        )}
        <PlayButton
          label={t('practice:exercisePage.start')}
          render={
            <Link
              to="/play/exercise/$exerciseId"
              params={{ exerciseId: exercise.id }}
              search={{ ...playSearch, mode: 'wait' }}
              state={START_PLAYING}
            />
          }
        />
        <Button
          icon={Volume2}
          render={
            <Link
              to="/play/exercise/$exerciseId"
              params={{ exerciseId: exercise.id }}
              search={{ ...playSearch, mode: 'listen' }}
              state={START_PLAYING}
            />
          }
        >
          {t('practice:exercisePage.listen')}
        </Button>
      </Toolbar>
    </div>
  )
}
