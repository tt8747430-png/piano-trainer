import { useId, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { useTranslation } from 'react-i18next'
import type { SavedAnswer } from '@/entities/progress'
import { LiveKeyboard } from '@/features/playback'
import {
  answerKeys,
  answeredOf,
  answerMarks,
  choiceAnswer,
  choosesKeys,
  givenNotes,
  isChoice,
  targetKeys,
  type AnsweredQuestion,
} from '@/features/trainer'
import { formatDecimal, useLocale, useNoteSpelling } from '@/shared/i18n'
import { cn, elementIn } from '@/shared/lib'
import {
  keyboardRange,
  midi,
  printedSymbol,
  rangeOf,
  writtenName,
  type KeyRange,
} from '@/shared/lib/music'
import { useOctaveShift } from '@/shared/ui'
import { AnsweredChoices } from './AnsweredChoices'
import { AnswerHead, STAFF_HEIGHT, StaffLines, type AnswerVerdict } from './AnswerHead'
import { RoundStaff } from './RoundStaff'
import { showsStaff } from './staff-question'
import { useRoundWords } from './use-round-words'

const CELL = 30
const CLEF = 36
const BAR = 4
const HEAD_Y = 32
const DRAWN_LEAST: KeyRange = { from: midi(60), to: midi(76) }
const DRAWN_KEYS_PX = 120
const OCTAVED: ReadonlySet<string> = new Set(['read-note', 'build-interval'])

const verdictOf = (answer: AnsweredQuestion): AnswerVerdict =>
  answer.correct ? 'right' : answer.given === undefined ? 'shown' : 'wrong'

function AnswerStrip({
  answers,
  at,
  label,
  said,
  onSelect,
}: {
  answers: readonly AnsweredQuestion[]
  at: number
  label: string
  said: (index: number) => string
  onSelect: (index: number) => void
}) {
  const strip = useRef<HTMLDivElement>(null)
  const move = (index: number) => {
    const to = Math.min(answers.length - 1, Math.max(0, index))
    onSelect(to)
    const button = elementIn(strip.current, `[data-answer="${to}"]`, HTMLButtonElement)
    button?.focus({ preventScroll: true })
    const row = strip.current
    if (!button || !row) return
    const left = button.offsetLeft - row.clientWidth / 2 + button.offsetWidth / 2
    row.scrollTo({ left, behavior: 'instant' })
  }
  const keyed = (event: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowLeft: -1, Home: -Infinity, End: Infinity }[event.key]
    if (step === undefined) return
    event.preventDefault()
    move(Number.isFinite(step) ? at + step : step < 0 ? 0 : answers.length - 1)
  }
  return (
    <div
      ref={strip}
      role="toolbar"
      aria-label={label}
      aria-orientation="horizontal"
      onKeyDown={keyed}
      className="-mx-gutter flex overflow-x-auto overscroll-x-contain px-gutter text-foreground [scrollbar-width:none]"
    >
      <svg
        viewBox={`0 0 ${CLEF} ${STAFF_HEIGHT}`}
        width={CLEF}
        height={STAFF_HEIGHT}
        aria-hidden
        className="block shrink-0"
      >
        <StaffLines width={CLEF} />
        <text x={2} y={54} fontFamily="Noto Music, serif" fontSize={40} fill="currentColor">
          𝄞
        </text>
      </svg>
      {answers.map((answer, index) => {
        const chosen = index === at
        const last = index === answers.length - 1
        return (
          <button
            key={index}
            type="button"
            data-answer={index}
            tabIndex={chosen ? 0 : -1}
            aria-pressed={chosen}
            aria-label={said(index)}
            onClick={() => onSelect(index)}
            className={cn(
              'relative flex shrink-0 flex-col items-center rounded-control focus-visible:-outline-offset-2',
              chosen ? 'bg-muted' : 'hover:bg-muted/60',
            )}
          >
            <svg
              viewBox={`0 0 ${CELL} ${STAFF_HEIGHT}`}
              width={CELL}
              height={STAFF_HEIGHT}
              aria-hidden
              className="block"
            >
              <StaffLines width={CELL} bar={last || (index + 1) % BAR === 0} />
              <AnswerHead x={CELL / 2 - 1} y={HEAD_Y} verdict={verdictOf(answer)} />
            </svg>
            <span
              aria-hidden
              className={cn(
                'h-5 text-xs leading-5 tabular-nums',
                chosen ? 'font-bold text-foreground' : 'text-muted-foreground',
              )}
            >
              {chosen || index % BAR === 0 ? index + 1 : ''}
            </span>
          </button>
        )
      })}
    </div>
  )
}

function DrawnKeys({ answer }: { answer: AnsweredQuestion }) {
  const { question, given } = answer
  const target = targetKeys(question)
  const pressed = Array.isArray(given) ? given : null
  const checked = pressed ? answerKeys(question, pressed) : null
  const choice = isChoice(question)
  if (!checked && target.length === 0) return null
  const shown = [...target, ...(pressed ?? [])]
  return (
    <div className="-mx-gutter overflow-hidden sm:mx-0 sm:rounded-card">
      <LiveKeyboard
        range={keyboardRange(shown, DRAWN_LEAST)}
        inView={rangeOf(shown)}
        height={DRAWN_KEYS_PX}
        marks={checked ? checked.marks : choice ? undefined : answerMarks(question)}
        wrong={checked?.wrong}
        outlined={checked?.outlined}
        lit={!checked && choice ? new Set(target) : undefined}
        namesKeys={!choosesKeys(question)}
        showsSound={false}
        typable={false}
        spacePedal={false}
      />
    </div>
  )
}

function AnswerDrawn({ answer, number }: { answer: AnsweredQuestion; number: number }) {
  const { t } = useTranslation(['account', 'quiz'])
  const words = useRoundWords()
  const spell = useNoteSpelling()
  const shift = useOctaveShift()
  const locale = useLocale()
  const { question, given } = answer
  const verdict = verdictOf(answer)
  const choices = isChoice(question) ? words.options(question) : null
  const givenSaid =
    given === undefined
      ? null
      : typeof given === 'string'
        ? (choices?.find((choice) => choice.value === given)?.label ?? given)
        : givenNotes(question, given)
            .map((note, i) =>
              OCTAVED.has(question.mode)
                ? printedSymbol(writtenName(given[i] ?? midi(60), note, shift))
                : spell(note),
            )
            .join(' ')
  const answerSaid = choosesKeys(question) ? words.notes(question) : words.answer(question)
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h3 className="flex min-h-[2lh] items-baseline gap-3 font-display text-2xl leading-tight text-balance sm:text-3xl">
          <span className="text-muted-foreground tabular-nums">{number}</span>
          <span className="min-w-0">{words.prompt(question)}</span>
        </h3>
        <p
          className={cn(
            'text-lg font-bold',
            verdict === 'right'
              ? 'text-learned'
              : verdict === 'wrong'
                ? 'text-destructive'
                : 'text-foreground',
          )}
        >
          {t(`account:profile.history.answers.${verdict}`)}
          <span className="ms-3 font-normal text-muted-foreground tabular-nums">
            {t('quiz:summary.seconds', { seconds: formatDecimal(locale, answer.ms / 1000) })}
          </span>
        </p>
        {choices ? null : (
          <div className="flex min-h-[2lh] flex-col">
            <p className="text-pretty">
              {givenSaid === null
                ? t('account:profile.history.answers.theAnswer', { answer: answerSaid })
                : t('account:profile.history.answers.yours', { answer: givenSaid })}
            </p>
            <p
              aria-hidden={verdict === 'wrong' ? undefined : true}
              className={cn(
                'text-pretty text-muted-foreground',
                verdict !== 'wrong' && 'invisible',
              )}
            >
              {t('account:profile.history.answers.theAnswer', { answer: answerSaid })}
            </p>
          </div>
        )}
      </div>
      {showsStaff(question) ? <RoundStaff question={question} /> : null}
      {choices && isChoice(question) ? (
        <AnsweredChoices
          choices={choices}
          answer={choiceAnswer(question)}
          chosen={typeof given === 'string' ? given : null}
        />
      ) : null}
      <DrawnKeys answer={answer} />
    </div>
  )
}

export function RunAnswers({ answers }: { answers: readonly SavedAnswer[] | undefined }) {
  const { t } = useTranslation(['account', 'quiz'])
  const words = useRoundWords()
  const headingId = useId()
  const read = useMemo(() => (answers ?? []).flatMap((each) => answeredOf(each) ?? []), [answers])
  const [at, setAt] = useState(() =>
    Math.max(
      0,
      read.findIndex((answer) => !answer.correct),
    ),
  )
  const shown = read[at]
  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-3">
      <h2 id={headingId} className="font-sans text-sm leading-natural font-semibold">
        {t('account:profile.history.answers.title')}
      </h2>
      {shown ? (
        <>
          <AnswerStrip
            answers={read}
            at={at}
            label={t('account:profile.history.answers.title')}
            said={(index) => {
              const answer = read[index]
              if (!answer) return ''
              const verdict = verdictOf(answer)
              return `${index + 1}. ${words.prompt(answer.question)}: ${t(`account:profile.history.answers.${verdict}`)}`
            }}
            onSelect={setAt}
          />
          <AnswerDrawn answer={shown} number={at + 1} />
        </>
      ) : (
        <p className="text-pretty text-muted-foreground">
          {t('account:profile.history.answers.totalsOnly')}
        </p>
      )}
    </section>
  )
}
