import { useInSight, useListFormat, useNoteName, type LocalText } from '@piano/ui/lib'
import { Mic } from 'lucide-react'
import {
  useEffect,
  useId,
  useImperativeHandle,
  useReducer,
  useRef,
  useState,
  type Ref,
} from 'react'
import { flushSync } from 'react-dom'
import { useTranslation } from 'react-i18next'
import type { LessonAnswer } from '@/entities/lesson'
import { useMicrophoneNotes, Piano } from '@/features/playback'
import { pitchClass, plainSpelling, rangeOf, type Midi } from '@piano/music'
import { usePlay } from '@/shared/lib/services'
import { Button } from '@piano/ui'
import {
  answerSounds,
  chosenOf,
  FRESH_QUESTION,
  questionKeys,
  questionReducer,
  questionRoom,
  waitsForKeys,
  whyWrong,
  type QuestionAnswer,
} from '../model/lesson-question'
import type { AskedQuestion } from '../model/use-question-turn'
import { LessonText } from './LessonText'

export function QuestionBlock({
  ask,
  said,
  answer,
  onDone,
  ref,
}: {
  ask: LocalText
  said: LessonAnswer
  answer: QuestionAnswer
  onDone?: () => void
  ref?: Ref<AskedQuestion>
}) {
  const { t } = useTranslation(['learn', 'music'])
  const id = useId()
  const sound = usePlay()
  const noteName = useNoteName()
  const list = useListFormat()
  const [state, dispatch] = useReducer(questionReducer, FRESH_QUESTION)
  const [played, setPlayed] = useState(false)
  const figure = useRef<HTMLElement>(null)
  const again = useRef<HTMLButtonElement>(null)
  const show = useRef<HTMLButtonElement>(null)
  const outcome = useRef<HTMLDivElement>(null)
  const keys = questionKeys(state, answer)
  const count = chosenOf(state.chosen, answer)
  const choose = (key: Midi) => {
    if (!waiting) return
    const event = { type: 'toggle', key, answer } as const
    const next = questionReducer(state, event)
    dispatch(event)
    if (next.stage === 'right') {
      sound(answerSounds(said, next.chosen))
      onDone?.()
    }
  }
  const play = (key: Midi) => {
    if (state.chosen.includes(key)) return
    setPlayed(true)
    choose(key)
  }
  const choosing = state.stage === 'choosing'
  const waiting = waitsForKeys(state)
  useEffect(() => {
    if (!choosing) outcome.current?.scrollIntoView({ block: 'nearest' })
  }, [choosing, state.stage])
  useImperativeHandle(ref, () => {
    if (!figure.current) throw new Error('A question is asked before it is drawn')
    return { figure: figure.current, waiting, play }
  })
  const heard = useInSight(figure) && waiting
  const microphone = useMicrophoneNotes(heard, play)
  const hearing = heard && microphone.listening.kind === 'on'
  const why = state.stage === 'wrong' ? whyWrong(state, answer) : null
  const wrongLine =
    why === null
      ? t('question.wrong')
      : 'lowest' in why
        ? t('question.wrongBass', { note: noteName(why.lowest) })
        : t('question.wrongNotes', {
            notes: list(why.played.map((key) => noteName(plainSpelling(pitchClass(key), true)))),
          })
  const line =
    state.stage === 'right'
      ? t('question.right')
      : state.stage === 'wrong'
        ? wrongLine
        : state.stage === 'answer'
          ? t('question.shown')
          : t('question.chosen', { ...count, count: count.total })
  return (
    <figure ref={figure} role="group" aria-labelledby={id} className="mt-2 flex flex-col gap-3">
      <div className="-mb-2 flex flex-col">
        <p id={id} className="flex min-h-11 items-center text-lg font-semibold text-pretty">
          <span>
            <LessonText text={ask} />
          </span>
        </p>
        <div className="flex items-center gap-2 print:hidden">
          <p className="flex-1 text-sm text-muted-foreground">
            {microphone.listening.kind === 'refused'
              ? t(`question.microphone.${microphone.listening.problem}`)
              : hearing
                ? t('question.microphone.on')
                : t('question.onKeys')}
          </p>
          <Button
            tone="ghost"
            icon={Mic}
            label={t('question.microphone.label')}
            pressed={hearing}
            disabled={!waiting}
            onClick={() => microphone.turn(!hearing)}
          />
        </div>
      </div>
      <Piano
        place="example"
        {...keys}
        names={state.stage === 'right' || state.stage === 'answer' ? 'chosen' : 'none'}
        range={rangeOf(
          questionRoom(answer, played && state.stage !== 'answer' ? state.chosen : []),
        )}
        onKeyPress={state.stage === 'answer' ? undefined : choose}
      />
      <div
        ref={outcome}
        className="flex scroll-mb-4 items-center gap-2 large-text:flex-wrap large-text:justify-end"
      >
        <p
          role="status"
          data-stage={state.stage}
          className="flex-1 section-label large-text:basis-full data-[stage=choosing]:print:hidden data-[stage=right]:text-success data-[stage=wrong]:text-destructive"
        >
          {line}
        </p>
        {choosing && state.chosen.length === 0 ? null : (
          <Button
            ref={again}
            tone="link"
            onClick={() => {
              flushSync(() => {
                dispatch({ type: 'retry' })
                setPlayed(false)
              })
              show.current?.focus()
            }}
          >
            {t('music:run.retry')}
          </Button>
        )}
        {state.stage === 'right' || state.stage === 'answer' ? null : (
          <Button
            ref={show}
            tone="outline"
            onClick={() => {
              flushSync(() => dispatch({ type: 'reveal' }))
              onDone?.()
              sound(answerSounds(said, answer.keys))
              again.current?.focus()
            }}
          >
            {t('question.show')}
          </Button>
        )}
      </div>
    </figure>
  )
}
