import { LAPTOP, useLocale, useMediaQuery, SLOT_HOOK, unbroken } from '@piano/ui/lib'
import { KeyboardMusic } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { lessonById, type Chapter, type Journey, type JourneyStep } from '@/entities/lesson'
import {
  knownCount,
  selectAllAnswers,
  selectLearned,
  selectRead,
  useProgress,
  isLearned,
} from '@/entities/progress'
import {
  lessonStepId,
  skillsOfStep,
  stageRank,
  StepLink,
  stepIdOf,
  type StepId,
} from '@/entities/step'
import { localText } from '@/shared/i18n'
import {
  Group,
  LessonPath,
  LessonPathStep,
  LessonRow,
  LevelMark,
  ProgressBar,
  ScaleIcon,
  PlayButton,
} from '@piano/ui'
import { isBegun, journeyProgress, lessonShare, openJourneyStep } from '@/features/progress'
import { afterWorthSaying } from '../model/after'
import { LessonsFrame } from './LessonsFrame'
import { useStepTitle } from '@/entities/course'

const ICON = {
  chords: KeyboardMusic,
  scale: ScaleIcon,
} as const

interface Place {
  reached: boolean
  passed: boolean
  first: boolean
  last: boolean
}

function StepRow({
  step,
  number,
  numbers,
  next,
  place,
}: {
  step: JourneyStep
  number: number | undefined
  numbers: ReadonlyMap<StepId, number>
  next: boolean
  place: Place
}) {
  const { t } = useTranslation('learn')
  const title = useStepTitle()(step).primary
  const learned = useProgress(selectLearned)
  const read = useProgress(selectRead)
  const answers = useProgress(selectAllAnswers)
  const id = stepIdOf(step)
  const done = isLearned(learned, id)
  const lesson = step.kind === 'lesson' ? lessonById(step.lessonId) : undefined
  const share = lesson ? lessonShare(lesson.sections.length, read[id], done) : 0
  const asked = (lesson?.after ?? []).flatMap((each) => {
    const n = numbers.get(lessonStepId(each))
    return n === undefined ? [] : [n]
  })
  const after = number === undefined ? asked : afterWorthSaying(asked, number)
  const skills = skillsOfStep(step)
  const detail =
    step.kind === 'lesson'
      ? [
          number === undefined ? null : t('lessonNumber', { n: number }),
          after.length > 0 ? t('after', { lessons: after.map(String) }) : null,
        ]
      : [
          t(`kind.${step.kind}`),
          skills.length === 1
            ? t(knownCount(skills, answers) === 1 ? 'knownOne' : 'notKnownYet')
            : skills.length > 0
              ? t('known', { known: knownCount(skills, answers), total: skills.length })
              : null,
        ]
  const Icon = step.kind === 'lesson' ? null : ICON[step.kind]
  return (
    <LessonPathStep {...place}>
      <LessonRow
        render={<StepLink step={step} />}
        mark={Icon ? <Icon strokeWidth={1.75} /> : undefined}
        done={done}
        share={share}
        current={next}
        title={title}
        detail={detail.filter(Boolean).join(' · ')}
      />
    </LessonPathStep>
  )
}

function ChapterGroup({
  chapter,
  n,
  numbers,
  next,
  placeOf,
}: {
  chapter: Chapter
  n: number
  numbers: ReadonlyMap<StepId, number>
  next: StepId | undefined
  placeOf: (step: StepId) => Place
}) {
  const { t } = useTranslation('learn')
  const locale = useLocale()
  const learned = useProgress(selectLearned)
  const ids = chapter.steps.map(stepIdOf)
  const done = ids.filter((each) => isLearned(learned, each)).length
  const title = localText(chapter.title, locale)
  return (
    <Group
      className="mb-6 break-inside-avoid"
      title={
        <>
          <span className="sr-only">{t('journey.chapter', { n, title })}</span>
          <span aria-hidden>
            {n} · {title}
          </span>
        </>
      }
      action={
        <span className="text-sm whitespace-nowrap text-muted-foreground tabular-nums">
          {t('journey.of', { learned: done, total: ids.length })}
        </span>
      }
    >
      <LessonPath>
        {chapter.steps.map((step) => {
          const stepId = stepIdOf(step)
          return (
            <StepRow
              key={stepId}
              step={step}
              number={numbers.get(stepId)}
              numbers={numbers}
              next={stepId === next}
              place={placeOf(stepId)}
            />
          )
        })}
      </LessonPath>
    </Group>
  )
}

export function LevelLessons({ journey }: { journey: Journey }) {
  const { t } = useTranslation(['learn', 'common'])
  const locale = useLocale()
  const learned = useProgress(selectLearned)
  const read = useProgress(selectRead)
  const stepTitle = useStepTitle()
  const laptop = useMediaQuery(LAPTOP)
  const progress = journeyProgress(journey, learned)
  const steps = journey.chapters.flatMap((chapter) => chapter.steps)
  const numbers = new Map(
    steps
      .filter((step) => step.kind === 'lesson')
      .map((step, i): [StepId, number] => [stepIdOf(step), i + 1]),
  )
  const isDone = (id: StepId) => isLearned(learned, id)
  const next = openJourneyStep(journey, learned, read)
  const go = steps.find((step) => stepIdOf(step) === next) ?? steps[0]
  const goWord = !next
    ? 'review'
    : progress.done === 0 && !isBegun(read, next)
      ? 'start'
      : 'continue'
  const placeOf = (id: StepId): Place => {
    const order = (
      journey.chapters.find((chapter) => chapter.steps.some((step) => stepIdOf(step) === id))
        ?.steps ?? []
    ).map(stepIdOf)
    const at = order.indexOf(id)
    return {
      reached: isDone(id) || id === next,
      passed: isDone(id),
      first: at === 0,
      last: at === order.length - 1,
    }
  }
  return (
    <LessonsFrame
      about={
        <>
          <p {...SLOT_HOOK.on('printed-title')} aria-hidden className="subject-title">
            {unbroken(localText(journey.title, locale))}
          </p>
          <p className="max-w-reading text-base text-pretty text-muted-foreground">
            {unbroken(localText(journey.goal, locale))}
          </p>
        </>
      }
      progress={
        <>
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-3">
              <LevelMark rank={stageRank(journey.stage)} size="tile" />
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="font-semibold">{t(`common:stage.${journey.stage}`)}</span>
                <span className="text-sm whitespace-nowrap text-muted-foreground tabular-nums">
                  {t('learn:progress', { learned: progress.done, total: progress.total })}
                </span>
              </div>
            </div>
            <ProgressBar done={progress.done} total={progress.total} />
          </div>
          {go ? (
            <PlayButton
              {...(laptop ? { className: 'button-wraps' } : { wide: true })}
              render={<StepLink step={go} />}
            >
              {t(`learn:journey.${goWord}`, { title: stepTitle(go).primary })}
            </PlayButton>
          ) : null}
        </>
      }
    >
      <div className="-mb-6 gap-6 sm:max-lg:columns-2 lg:columns-[22rem]">
        {journey.chapters.map((chapter, i) => (
          <ChapterGroup
            key={chapter.id}
            chapter={chapter}
            n={i + 1}
            numbers={numbers}
            next={next}
            placeOf={placeOf}
          />
        ))}
      </div>
    </LessonsFrame>
  )
}
