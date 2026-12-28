import { useElementSize, useLocale, useNoteSpelling } from '@piano/ui/lib'
import { useHandsOptions, KeyPicker } from '@piano/ui/music'
import { useMarkPracticeUsed, usePracticeFavourites } from '@/features/manage-items'
import { Link, useParams, useSearch } from '@tanstack/react-router'
import { Volume2 } from 'lucide-react'
import { useMemo, useRef } from 'react'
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
import { ScreenKeyboard, TappableStaff, arrangeExercise } from '@/features/playback'
import { PianoButton } from '@/widgets/collection'
import { localText } from '@/shared/i18n'
import { START_PLAYING, useSetSearch } from '@/shared/lib'
import { HANON_NUMBERS, HANON_RHYTHMS } from '@/shared/lib/exercise'
import { keysAround, midiOf, noteParam, type Hand } from '@piano/music'
import { TEMPO_RANGE } from '@/shared/lib/schedule'
import {
  FloatingActions,
  Group,
  Row,
  Choice,
  Stepper,
  BackButton,
  FloatingPiece,
  FloatingPieceLink,
  FloatingPieces,
  FloatingPlayLink,
  ScreenHeader,
  FavouriteButton,
} from '@piano/ui'
import type { ExercisePageSearch } from '../model/exercise-page-search'
import { firstPosition } from '../model/first-position'
import { openingSystems } from '../model/opening-bars'
import { EndRow } from './EndRow'

const OPENING_BARS = 4
const BARS_A_SYSTEM = 2
const STAFF_WIDTH = 301
const MAX_SCALE = 1.3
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
  const column = useRef<HTMLDivElement>(null)
  const { width } = useElementSize(column)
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
  const shownHand: Hand = hands === 'lh' ? 'lh' : 'rh'
  const shown = useMemo(
    () => firstPosition(performance, shownHand, midiOf(choice.root, 4) % 12),
    [performance, shownHand, choice.root],
  )
  const scale = Math.min(MAX_SCALE, width / STAFF_WIDTH)
  const staff = shownHand === 'lh' ? 'bass' : 'treble'
  const room = width > 0 ? width / scale : STAFF_WIDTH
  const systems = useMemo(
    () =>
      openingSystems(performance, { count: OPENING_BARS, perSystem: BARS_A_SYSTEM, room, staff }),
    [performance, room, staff],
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
        title={t('practice:exercisePage.title')}
        back={<BackButton />}
        settings={<PianoButton />}
      />
      <ScreenKeyboard
        shown={shown}
        place="page"
        least={keysAround(Math.min(...shown.keys, 60), [5, 19], [12, 36])}
      />
      <div className="mx-auto flex w-full flex-col gap-4 lg:max-w-220 lg:gap-6 lg:pt-3">
        <div className="flex flex-col gap-4 lg:gap-5">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-0.5">
              <h2 className="subject-title text-pretty hyphens-long-words">{name}</h2>
              <FavouriteButton
                pressed={favourites.list.includes(exercise.id)}
                onToggle={() => favourites.toggle(exercise.id)}
              />
            </div>
            {source ? (
              <p className="ms-0.5 text-subhead/[normal] text-muted-foreground">{source}</p>
            ) : null}
          </div>
          <figure className="mt-1 flex flex-col gap-2">
            <div ref={column} className="flex min-w-0 flex-col gap-2">
              {width > 0
                ? systems.map((system) => (
                    <div key={system.from} className="pt-2.5 pb-1">
                      <TappableStaff
                        music={system.music}
                        score={system.score}
                        staff={staff}
                        scale={scale}
                        fill={width}
                        firstBar={system.from + 1}
                        bands={false}
                        tempo={tempo}
                      />
                    </div>
                  ))
                : null}
            </div>
            <figcaption className="text-footnote leading-natural text-muted-foreground tabular-nums">
              {t('practice:exercisePage.bars', {
                last: shownBars,
                count: performance.bars.length,
              })}
            </figcaption>
          </figure>
        </div>
        <div className="mt-2 flex flex-col gap-6 lg:mt-0">
          <section className="flex min-w-0 flex-col gap-2">
            <h3 className="section-head">{t('practice:exercisePage.options')}</h3>
            <Group>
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
                <EndRow label={t('practice:exercisePage.hands')}>
                  <Choice
                    options={handsOptions}
                    label={t('practice:exercisePage.hands')}
                    value={hands}
                    onChange={(each) => setSearch({ hands: each })}
                  />
                </EndRow>
              )}
              {exercise.fields.rhythm ? (
                <EndRow label={t('player:exercise.rhythm.label')} width="wide">
                  <Choice
                    label={t('player:exercise.rhythm.label')}
                    value={choice.rhythm}
                    options={HANON_RHYTHMS.map((each) => ({
                      value: each,
                      label: t(`player:exercise.rhythm.${each}`),
                    }))}
                    onChange={(each) => setSearch({ rhythm: each === 'even' ? undefined : each })}
                  />
                </EndRow>
              ) : null}
              {exercise.options.oneKey ? null : (
                <EndRow label={t('practice:exercisePage.order')}>
                  <Choice
                    label={t('practice:exercisePage.order')}
                    value={order ?? 'fifths'}
                    options={(['fifths', 'chromatic'] as const).map((each) => ({
                      value: each,
                      label: t(`practice:exercisePage.orders.${each}`),
                    }))}
                    onChange={(each) =>
                      setSearch({ order: each === 'chromatic' ? each : undefined })
                    }
                  />
                </EndRow>
              )}
              {exercise.fields.octaves ? (
                <EndRow label={t('practice:exercisePage.octaves')}>
                  <Choice
                    label={t('practice:exercisePage.octaves')}
                    value={choice.octaves}
                    options={exercise.fields.octaves.map((each) => ({
                      value: each,
                      label: String(each),
                    }))}
                    onChange={(each) => setSearch({ octaves: each })}
                  />
                </EndRow>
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
                    typed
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
                    typed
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
          </section>
          <section className="flex flex-col gap-2">
            <h3 className="section-head">{t('practice:exercisePage.how')}</h3>
            <p className="card p-4 text-subhead leading-[1.45] text-pretty">
              {localText(exercise.how, locale)}
            </p>
          </section>
        </div>
      </div>
      <FloatingActions>
        <FloatingPieces label={t('practice:transport')} compact={exercise.options.oneKey}>
          {exercise.options.oneKey ? null : (
            <KeyPicker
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
                <FloatingPiece
                  label={t('practice:exercisePage.keyIs', { key: spell(choice.root) })}
                  caption={t('practice:exercisePage.key')}
                  captionFirst
                  round
                  aria-haspopup="dialog"
                >
                  <span className="text-lg font-bold">{spell(choice.root)}</span>
                </FloatingPiece>
              }
            />
          )}
          <FloatingPlayLink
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
          <FloatingPieceLink
            label={t('practice:exercisePage.listen')}
            caption={t('practice:exercisePage.listen')}
            round
            render={
              <Link
                to="/play/exercise/$exerciseId"
                params={{ exerciseId: exercise.id }}
                search={{ ...playSearch, mode: 'listen' }}
                state={START_PLAYING}
              />
            }
          >
            <Volume2 aria-hidden />
          </FloatingPieceLink>
        </FloatingPieces>
      </FloatingActions>
    </div>
  )
}
