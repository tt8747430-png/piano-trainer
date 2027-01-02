import type { KeyMarks } from '@piano/ui/music'
import { Volume2 } from 'lucide-react'
import { useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Piano, useLaptopKeysPx, useMidiKeyDown } from '@/features/playback'
import {
  answerKeys,
  useDegreeName,
  answerMarks,
  playedMarks,
  choiceAnswer,
  choosesKeys,
  heardFirst,
  isCard,
  isChoice,
  pressesKeys,
  roundRange,
  targetKeys,
  type Asks,
  type Question,
  type TrainerRun,
} from '@/features/trainer'
import { cn, LAPTOP, useMediaQuery, useNoteName, useNoteSpelling } from '@piano/ui/lib'
import { useWakeLock } from '@/shared/lib'
import { type KeyRange, midi, type Midi, type Tone } from '@piano/music'
import { Button, PlayButton } from '@piano/ui'
import { AnsweredChoices } from './AnsweredChoices'
import { ANSWER_TILE, ANSWERS_ROW } from './answers-row'
import { DegreeSlots } from './DegreeSlots'
import { RoundStaff } from './RoundStaff'
import { showsStaff } from './staff-question'
import { TrainerProgress } from './TrainerProgress'
import { usePlayedAnswers } from './use-played-answers'
import { useRoundShortcuts } from './use-round-shortcuts'
import { useRoundWords } from './use-round-words'

const LONG_WORD = /\p{L}{14,}/u
const NO_SOUND: ReadonlySet<Midi> = new Set()

const FOOT =
  'h-12.5 min-w-0 rounded-control px-4 text-base leading-tight whitespace-nowrap landscape-phone:h-11 landscape-phone:flex-none large-text:h-auto large-text:min-h-12.5 large-text:min-w-max large-text:px-2 large-text:text-[5.6vw]'
const MAIN = 'flex-1 lg:ms-auto lg:max-w-60'

const KEYS: Readonly<Record<'phone' | 'laptop', KeyRange>> = {
  phone: { from: midi(48), to: midi(72) },
  laptop: { from: midi(36), to: midi(96) },
}

function hides(question: Question, side: 'name' | 'keys' | 'staff'): boolean {
  if (isCard(question)) return question.show !== side
  return heardFirst(question) && side !== 'name'
}

function ChordHint({ tones }: { tones: readonly Tone[] }) {
  const { t } = useTranslation('quiz')
  const spell = useNoteSpelling()
  const [shown, setShown] = useState(false)
  return (
    <Button tone="link" aria-expanded={shown} onClick={() => setShown((was) => !was)}>
      {shown
        ? t('hintNotes', { notes: tones.map((tone) => spell(tone.note)).join(' ') })
        : t('hint')}
    </Button>
  )
}

export function TrainerBoard({
  trainer,
  asks,
  onStop,
  timer,
}: {
  trainer: TrainerRun
  asks: Asks
  onStop?: () => void
  timer?: ReactNode
}) {
  useWakeLock()
  const laptop = useMediaQuery(LAPTOP)
  const laptopKeysPx = useLaptopKeysPx()
  const { t } = useTranslation(['quiz', 'common', 'music'])
  const words = useRoundWords()
  const nameNote = useNoteName()
  const { question, selected, result } = trainer.round
  const round = roundRange(asks, question, laptop ? KEYS.laptop : KEYS.phone)
  const prompt = useRef<HTMLHeadingElement>(null)
  const primary = useRef<HTMLButtonElement>(null)
  const checkHint = useId()
  const card = isCard(question)

  const choosing = choosesKeys(question) && !result
  const pressing = pressesKeys(question) && !result
  useMidiKeyDown((key) => {
    if (choosing) {
      if (!selected.includes(key)) trainer.toggleKey(key)
    } else if (pressing || (card && !result)) trainer.pressKey(key)
  })
  const { goesOn } = usePlayedAnswers(trainer)
  const choices = isChoice(question) ? words.options(question) : null
  const heard = heardFirst(question)
  const seenFirst =
    card ||
    question.mode === 'name-chord' ||
    question.mode === 'name-interval' ||
    question.mode === 'name-cadence' ||
    (question.mode === 'build-chord' && question.cadence !== undefined)
  const hears =
    heard ||
    (seenFirst && result !== null) ||
    (isChoice(question) &&
      !seenFirst &&
      question.mode !== 'key-signature' &&
      question.mode !== 'name-term')
  const degreeName = useDegreeName()
  const board = useRef<HTMLElement>(null)
  const outcome = useRef<HTMLDivElement>(null)
  const shown = useRef<Question | null>(null)
  const answered = useRef(result)
  useLayoutEffect(() => {
    const focused = document.activeElement
    const ours =
      focused === null ||
      focused === document.body ||
      focused === primary.current ||
      board.current?.contains(focused)
    if (shown.current !== question) {
      shown.current = question
      answered.current = result
      if (ours) prompt.current?.focus()
      return
    }
    if (answered.current === null && result !== null) {
      if (ours) primary.current?.focus({ preventScroll: true })
      outcome.current?.scrollIntoView({ block: 'nearest' })
    }
    answered.current = result
  }, [question, result])
  const staffed = showsStaff(question)
  const goOn = trainer.next
  const action = result
    ? goOn
    : card
      ? trainer.reveal
      : choosing && selected.length > 0
        ? trainer.check
        : null
  useRoundShortcuts({
    action,
    answers:
      choices && !result
        ? choices.map(
            ({ value }) =>
              () =>
                trainer.choose(value),
          )
        : [],
    hear: hears ? trainer.hear : null,
    reveal: card && !result ? trainer.reveal : null,
  })
  const revealed = result?.kind === 'revealed' || result?.kind === 'shown'
  const told = revealed || (result !== null && isChoice(question))
  const checked =
    result && !revealed && (choosesKeys(question) || pressesKeys(question))
      ? answerKeys(question, selected, degreeName, round)
      : null
  const marks: KeyMarks | undefined = told
    ? answerMarks(question)
    : checked
      ? checked.marks
      : question.mode === 'build-interval'
        ? new Map([[question.low, { tone: 'lower', note: question.lowNote }]])
        : !result && !hides(question, 'keys') && (card || isChoice(question))
          ? playedMarks(question)
          : undefined
  const builds = choosesKeys(question)
  const answerSaid = words.correction(question)
  const verdict = !result
    ? null
    : result.kind === 'revealed'
      ? result.played
        ? t('quiz:right')
        : null
      : result.correct
        ? t('quiz:right')
        : result.kind === 'shown'
          ? t('quiz:itIs', { answer: answerSaid })
          : result.kind === 'keys' && result.wrongBass && question.mode === 'build-chord'
            ? t('quiz:wrongBass', {
                answer: answerSaid,
                bass: nameNote(question.tones[question.inversion ?? 0]?.note ?? question.root),
              })
            : t('quiz:itWas', { answer: answerSaid })
  const heading = card && result ? words.answer(question) : words.prompt(question)
  const building = question.mode === 'build-chord' && !question.cadence ? question : null
  const primaryLabel = result
    ? trainer.run.over
      ? t('quiz:results')
      : t('quiz:next')
    : card
      ? t('quiz:reveal')
      : choosesKeys(question)
        ? t('quiz:check')
        : t('quiz:next')

  const answers = choices !== null && choices !== undefined && isChoice(question)
  const verdictAtop = staffed && answers && result !== null
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 landscape-phone:gap-2 short-window:gap-2">
      <TrainerProgress trainer={trainer} onStop={onStop} timer={timer} />
      <section
        ref={board}
        data-slot="trainer-board"
        className={cn(
          'flex min-h-0 flex-1 flex-col gap-3 short-window:gap-2 landscape-phone:grid landscape-phone:grid-cols-[minmax(0,1fr)_9rem] low-phone:grid-cols-[minmax(0,1fr)_8.25rem] landscape-phone:grid-rows-[1fr_auto] landscape-phone:gap-x-4 landscape-phone:gap-y-2 low-phone:gap-y-1',
          isChoice(question) && 'low-phone:[--keys-most:3.25rem]',
          (card || isChoice(question)) && 'upright-short-phone:[--keys-most:4.5rem]',
        )}
      >
        <div className="mx-auto flex w-full max-w-190 flex-1 flex-col">
          <div
            className={cn(
              'my-auto low-phone:mt-0 flex flex-col gap-3 py-2 short-window:gap-2 short-window:py-0 landscape-phone:gap-2 low-phone:gap-1 landscape-phone:py-0',
              staffed &&
                'landscape-phone:grid landscape-phone:grid-cols-[auto_minmax(0,1fr)] landscape-phone:content-center landscape-phone:gap-x-4',
            )}
          >
            <div
              className={cn(
                'flex items-start gap-3 landscape-phone:items-center',
                staffed
                  ? 'landscape-phone:col-start-2 landscape-phone:row-start-1'
                  : 'lg:mx-auto lg:max-w-full lg:w-fit',
              )}
            >
              {hears || seenFirst ? (
                <span
                  aria-hidden
                  className={cn(
                    'size-11 shrink-0 narrow-phone:hidden large-text:hidden',
                    staffed && 'landscape-phone:hidden',
                  )}
                />
              ) : null}
              <div className="flex min-w-0 flex-1 flex-col items-center gap-2 text-center">
                <h2
                  ref={prompt}
                  tabIndex={-1}
                  className={cn(
                    'text-balance wrap-break-word outline-none landscape-phone:hyphens-none',
                    LONG_WORD.test(heading)
                      ? 'hyphens-long-words'
                      : 'large-text:hyphens-long-words',
                    verdictAtop && 'landscape-phone:opacity-0',
                    building
                      ? 'text-5xl large-text:text-[13vw] landscape-phone:text-3xl'
                      : 'text-2xl small-phone:text-xl sm:text-4xl short-window:text-2xl large-text:text-[8vw] landscape-phone:text-xl',
                  )}
                >
                  {heading}
                </h2>
                {question.mode === 'name-term' ? (
                  <p className="text-muted-foreground">{t('quiz:prompt.nameTerm')}</p>
                ) : null}
                {building ? (
                  <div
                    className={cn(result && 'invisible')}
                    aria-hidden={result ? true : undefined}
                  >
                    <ChordHint key={trainer.number} tones={building.tones} />
                  </div>
                ) : null}
              </div>
              {hears ? (
                <PlayButton
                  label={t('quiz:playAgain')}
                  playing={trainer.hearing}
                  onPlay={trainer.hear}
                  icon={Volume2}
                />
              ) : seenFirst ? (
                <span
                  aria-hidden
                  className="size-11 shrink-0 narrow-phone:hidden large-text:hidden"
                />
              ) : null}
            </div>

            {staffed ? (
              <div
                className={cn(
                  'grid landscape-phone:col-start-1 landscape-phone:row-start-1 landscape-phone:self-center',
                  answers ? 'landscape-phone:row-span-2' : 'landscape-phone:row-span-3',
                )}
              >
                <RoundStaff
                  question={question}
                  told={result !== null}
                  hidden={!result && hides(question, 'staff')}
                  onTap={card ? (result ? goOn : trainer.reveal) : undefined}
                />
              </div>
            ) : null}
            {question.mode === 'key-degrees' ? (
              <DegreeSlots question={question} played={selected} answered={result !== null} />
            ) : null}

            {choices && isChoice(question) ? (
              result?.kind === 'choice' || result?.kind === 'shown' ? (
                <AnsweredChoices
                  choices={choices}
                  answer={choiceAnswer(question)}
                  chosen={result.kind === 'choice' ? result.chosen : null}
                />
              ) : (
                <div role="group" aria-label={t('quiz:answers')} className={ANSWERS_ROW}>
                  {choices.map(({ value, label }) => (
                    <Button
                      key={value}
                      tone="outline"
                      wide
                      className={ANSWER_TILE}
                      onClick={() => trainer.choose(value)}
                    >
                      {label}
                    </Button>
                  ))}
                </div>
              )
            ) : null}

            <div
              ref={outcome}
              aria-live="polite"
              className={cn(
                card ? 'min-h-14' : 'min-h-29',
                'flex scroll-mb-48 lg:scroll-mb-0 landscape-phone:scroll-mb-0 large-text:min-h-0 lg:min-h-14 short-window:min-h-7 short-window:flex-row short-window:flex-wrap short-window:justify-center short-window:gap-x-3 flex-col items-center gap-1 text-center landscape-phone:flex-row landscape-phone:flex-wrap landscape-phone:justify-center landscape-phone:gap-x-3 landscape-phone:gap-y-0',
                staffed && answers
                  ? 'landscape-phone:min-h-[clamp(0rem,100dvh-21rem,1.25rem)]'
                  : 'landscape-phone:min-h-[clamp(1.25rem,100dvh-19.5rem,2.75rem)]',
                verdictAtop && 'landscape-phone:contents',
              )}
            >
              {verdict ? (
                <p
                  className={cn(
                    'flex min-h-11 items-center text-center text-lg font-semibold text-balance lg:min-h-0 landscape-phone:min-h-0 landscape-phone:text-base',
                    verdictAtop &&
                      'landscape-phone:col-start-2 landscape-phone:row-start-1 landscape-phone:justify-center landscape-phone:self-center landscape-phone:leading-tight',
                    verdictAtop && (hears || seenFirst) && 'landscape-phone:me-14',
                    result?.correct
                      ? 'text-success'
                      : result?.kind === 'shown'
                        ? 'text-foreground'
                        : 'text-destructive',
                  )}
                >
                  {verdict}
                </p>
              ) : null}
              {result && !builds && question.mode !== 'key-degrees' ? (
                <p
                  className={cn(
                    'text-balance text-muted-foreground landscape-phone:text-sm',
                    verdictAtop && 'landscape-phone:col-span-2',
                  )}
                >
                  {words.why(question, result.kind === 'choice' ? result.chosen : undefined)}
                </p>
              ) : null}
              {goesOn ? (
                <p className="text-balance text-sm text-muted-foreground">{t('quiz:playToGoOn')}</p>
              ) : null}
            </div>
          </div>
        </div>

        {choosing && selected.length === 0 ? (
          <span id={checkHint} className="sr-only">
            {t('quiz:checkHint')}
          </span>
        ) : null}

        <div
          className={cn(
            'sticky bottom-0 z-dock mt-auto flex flex-col gap-3 bg-background max-lg:pb-3 short-window:gap-2 lg:static lg:flex-col-reverse landscape-phone:contents',
            question.mode === 'name-term' && 'lg:pb-8',
          )}
        >
          {question.mode === 'name-term' ? null : (
            <div className="-mx-gutter landscape-phone:col-span-2 landscape-phone:row-start-2">
              <Piano
                range={round}
                keys={result ? targetKeys(question) : undefined}
                height={laptopKeysPx}
                selected={
                  choosing || (pressing && question.mode === 'key-degrees')
                    ? new Set(selected)
                    : undefined
                }
                marks={marks}
                wrong={checked?.wrong}
                onKeyPress={
                  choosing
                    ? trainer.toggleKey
                    : pressing || (card && !result)
                      ? trainer.pressKey
                      : undefined
                }
                names={choosesKeys(question) || pressesKeys(question) ? 'c' : 'chosen'}
                sounding={heard && result === null ? NO_SOUND : undefined}
                typing={card ? 'keys' : 'keys-and-pedal'}
              />
            </div>
          )}
          <div className="mx-auto flex min-h-12.5 w-full max-w-190 justify-center gap-2 large-text:flex-wrap landscape-phone:col-start-2 landscape-phone:row-start-1 landscape-phone:flex-col landscape-phone:justify-center">
            {choosing && selected.length > 0 ? (
              <Button tone="outline" className={FOOT} onClick={trainer.clear}>
                {t('quiz:clear')}
              </Button>
            ) : !result && !card && !isChoice(question) ? (
              <Button tone="outline" className={FOOT} onClick={trainer.reveal}>
                {t('quiz:showAnswer')}
              </Button>
            ) : null}
            {action === null && !choosing ? null : (
              <Button
                ref={primary}
                className={cn(FOOT, MAIN, !builds && 'lg:me-auto')}
                disabled={action === null}
                aria-describedby={choosing && selected.length === 0 ? checkHint : undefined}
                onClick={action ?? undefined}
              >
                {primaryLabel}
              </Button>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}
