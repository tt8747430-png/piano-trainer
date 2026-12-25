import { Square, Volume2 } from 'lucide-react'
import { useId, useLayoutEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNoteSpelling } from '@/shared/i18n'
import { useMidiKeyDown, LiveKeyboard } from '@/features/playback'
import {
  answerKeys,
  answerMarks,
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
import { cn, LAPTOP, useMediaQuery, useWakeLock } from '@/shared/lib'
import { type KeyRange, midi, type Midi, rangeOf, type Tone } from '@/shared/lib/music'
import { RoundButton, type KeyMark } from '@/shared/ui'
import { Button } from '@/shared/ui/primitives/button'
import { AnsweredChoices } from './AnsweredChoices'
import { ANSWERS_ROW } from './answers-row'
import { DegreeSlots } from './DegreeSlots'
import { RoundStaff } from './RoundStaff'
import { showsStaff } from './staff-question'
import { useRoundShortcuts } from './use-round-shortcuts'
import { useRoundWords } from './use-round-words'

const FOOT =
  'h-12.5 min-w-0 flex-1 basis-0 landscape-phone:h-11 landscape-phone:flex-none rounded-pill px-5 text-base leading-tight font-bold whitespace-nowrap large-text:basis-auto large-text:px-3 large-text:text-[6vw]'
const QUIET =
  'bg-muted text-foreground hover:bg-foreground/10 disabled:text-foreground/45 disabled:opacity-100'
const BUILDING = 'basis-auto px-2 whitespace-normal'
const WAITING = 'disabled:bg-muted disabled:text-foreground/45 disabled:opacity-100'

const KEYS: Readonly<Record<'phone' | 'laptop', KeyRange>> = {
  phone: { from: midi(48), to: midi(72) },
  laptop: { from: midi(36), to: midi(96) },
}
const LAPTOP_KEYS_PX = 170

function hides(question: Question, side: 'name' | 'keys' | 'staff'): boolean {
  if (isCard(question)) return question.show !== side
  return heardFirst(question) && side !== 'name'
}

function ChordHint({ tones }: { tones: readonly Tone[] }) {
  const { t } = useTranslation('quiz')
  const spell = useNoteSpelling()
  const [shown, setShown] = useState(false)
  return (
    <Button
      variant="link"
      className="min-h-11 px-2 text-subhead font-semibold"
      aria-expanded={shown}
      onClick={() => setShown((was) => !was)}
    >
      {shown
        ? t('hintNotes', { notes: tones.map((tone) => spell(tone.note)).join(' ') })
        : t('hint')}
    </Button>
  )
}

export function TrainerBoard({ trainer, asks }: { trainer: TrainerRun; asks: Asks }) {
  useWakeLock()
  const laptop = useMediaQuery(LAPTOP)
  const { t } = useTranslation(['quiz', 'common', 'music'])
  const words = useRoundWords()
  const spell = useNoteSpelling()
  const { question, selected, result } = trainer.round
  const round = roundRange(asks, question, laptop ? KEYS.laptop : KEYS.phone)
  const prompt = useRef<HTMLHeadingElement>(null)
  const primary = useRef<HTMLButtonElement>(null)
  const checkHint = useId()
  const card = isCard(question)

  const choosing = choosesKeys(question) && !result
  const pressing = pressesKeys(question) && !result
  useMidiKeyDown((key) => {
    if (choosing) trainer.toggleKey(key)
    else if (pressing) trainer.pressKey(key)
  })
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
    (isChoice(question) && !seenFirst && question.mode !== 'key-signature')
  const board = useRef<HTMLElement>(null)
  const shown = useRef(question)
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
    if (answered.current === null && result !== null && ours) primary.current?.focus()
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
  })
  const revealed = result?.kind === 'revealed' || result?.kind === 'shown'
  const checked =
    result && !revealed && (choosesKeys(question) || pressesKeys(question))
      ? answerKeys(question, selected)
      : null
  const marks: ReadonlyMap<Midi, KeyMark> | undefined = revealed
    ? answerMarks(question)
    : question.mode === 'build-interval'
      ? new Map([[question.low, { tone: 'tonic', label: question.lowNote }]])
      : checked?.marks
  const lit =
    !revealed &&
    (result ? isChoice(question) : !hides(question, 'keys') && (card || isChoice(question)))
      ? new Set(targetKeys(question))
      : undefined
  const builds = choosesKeys(question)
  const answerSaid = words.correction(question)
  const verdict = !result
    ? null
    : result.kind === 'revealed'
      ? null
      : result.correct
        ? t('quiz:right')
        : result.kind === 'shown'
          ? t('quiz:itIs', { answer: answerSaid })
          : result.kind === 'keys' && result.wrongBass && question.mode === 'build-chord'
            ? t('quiz:wrongBass', {
                answer: answerSaid,
                bass: spell(question.tones[question.inversion ?? 0]?.note ?? question.root),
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

  return (
    <section
      ref={board}
      className="flex min-h-0 flex-1 flex-col gap-3 landscape-phone:grid landscape-phone:grid-cols-[minmax(0,1fr)_9rem] landscape-phone:gap-x-4 landscape-phone:gap-y-2"
    >
      <div className="mx-auto flex w-full max-w-190 flex-1 flex-col">
        <div
          className={cn(
            'my-auto flex flex-col gap-3 py-2 landscape-phone:gap-2 landscape-phone:py-0',
            staffed &&
              'landscape-phone:grid landscape-phone:grid-cols-[auto_minmax(0,1fr)] landscape-phone:content-center landscape-phone:gap-x-4',
          )}
        >
          <div className="flex items-start gap-3 landscape-phone:items-center">
            {hears || seenFirst ? (
              <span
                aria-hidden
                className="hidden size-11 shrink-0 lg:block landscape-phone:block"
              />
            ) : null}
            <div className="flex min-w-0 flex-1 flex-col items-center gap-2 text-center">
              <h2
                ref={prompt}
                tabIndex={-1}
                className={cn(
                  'text-balance hyphens-long-words wrap-break-word outline-none',
                  building
                    ? 'text-5xl leading-[1.0625] large-text:text-[13vw] landscape-phone:text-3xl'
                    : 'text-3xl sm:text-4xl large-text:text-[8.5vw] landscape-phone:text-2xl',
                )}
              >
                {heading}
              </h2>
              {building ? (
                <div className={cn(result && 'invisible')} aria-hidden={result ? true : undefined}>
                  <ChordHint key={trainer.number} tones={building.tones} />
                </div>
              ) : null}
            </div>
            {hears ? (
              <RoundButton
                label={trainer.hearing ? t('common:stop') : t('quiz:playAgain')}
                icon={trainer.hearing ? Square : Volume2}
                onClick={trainer.hear}
              />
            ) : seenFirst ? (
              <span aria-hidden className="size-11 shrink-0" />
            ) : null}
          </div>

          {staffed ? (
            <div className="grid landscape-phone:col-start-1 landscape-phone:row-span-3 landscape-phone:row-start-1 landscape-phone:self-center">
              <RoundStaff question={question} hidden={!result && hides(question, 'staff')} />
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
                    variant="outline"
                    size="lg"
                    className="h-auto min-h-12 py-2 text-balance whitespace-normal"
                    onClick={() => trainer.choose(value)}
                  >
                    {label}
                  </Button>
                ))}
              </div>
            )
          ) : null}

          <div
            aria-live="polite"
            className="flex min-h-29 flex-col items-center gap-1 text-center landscape-phone:min-h-0 landscape-phone:flex-row landscape-phone:flex-wrap landscape-phone:justify-center landscape-phone:gap-x-3 landscape-phone:gap-y-0"
          >
            {verdict ? (
              <p
                className={cn(
                  'flex min-h-11 items-center text-lg font-bold landscape-phone:min-h-0 landscape-phone:text-base',
                  result?.correct
                    ? 'text-learned'
                    : result?.kind === 'shown'
                      ? 'text-foreground'
                      : 'text-destructive',
                )}
              >
                {verdict}
              </p>
            ) : null}
            {result && !builds && question.mode !== 'key-degrees' ? (
              <p className="text-balance text-muted-foreground">{words.why(question)}</p>
            ) : null}
          </div>
        </div>
      </div>

      {choosing && selected.length === 0 ? (
        <span id={checkHint} className="sr-only">
          {t('quiz:checkHint')}
        </span>
      ) : null}

      <div className="mt-auto flex flex-col gap-3 lg:flex-col-reverse lg:gap-4 lg:pt-2 landscape-phone:contents">
        <div className="-mx-gutter landscape-phone:col-span-2 landscape-phone:row-start-2">
          <LiveKeyboard
            range={round}
            inView={result ? rangeOf(targetKeys(question)) : undefined}
            height={laptop ? LAPTOP_KEYS_PX : undefined}
            selected={
              choosing || (pressing && question.mode === 'key-degrees')
                ? new Set(selected)
                : undefined
            }
            lit={lit}
            marks={marks}
            outlined={checked?.outlined}
            wrong={checked?.wrong}
            onKeyPress={choosing ? trainer.toggleKey : pressing ? trainer.pressKey : undefined}
            namesKeys={!choosesKeys(question) && !pressesKeys(question)}
            showsSound={!heard || result !== null}
          />
        </div>
        <div className="mx-auto flex w-full max-w-190 gap-2 large-text:flex-wrap landscape-phone:col-start-2 landscape-phone:row-start-1 landscape-phone:flex-col landscape-phone:justify-center">
          {!result && !card && !isChoice(question) ? (
            <Button
              variant="ghost"
              className={cn(FOOT, QUIET, choosing && BUILDING)}
              onClick={trainer.reveal}
            >
              {t('quiz:showAnswer')}
            </Button>
          ) : null}
          {choosing ? (
            <Button
              variant="ghost"
              className={cn(FOOT, QUIET, BUILDING)}
              disabled={selected.length === 0}
              onClick={trainer.clear}
            >
              {t('quiz:clear')}
            </Button>
          ) : null}
          {action === null && isChoice(question) ? null : (
            <Button
              ref={primary}
              className={cn(FOOT, choosing && [BUILDING, WAITING])}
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
  )
}
