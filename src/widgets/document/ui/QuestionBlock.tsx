import type { LocalText } from '@piano/ui/lib'
import { Mic } from 'lucide-react'
import { useId, useReducer, useRef } from 'react'
import { flushSync } from 'react-dom'
import { useTranslation } from 'react-i18next'
import type { LessonAnswer } from '@/entities/lesson'
import { useMicrophoneNotes, useMidiKeyDown, ExampleKeyboard } from '@/features/playback'
import type { Midi } from '@piano/music'
import { usePlay } from '@/shared/lib/services'
import { Button } from '@piano/ui/primitives/button'
import {
  answerSounds,
  chosenOf,
  FRESH_QUESTION,
  questionKeys,
  questionReducer,
  questionRoom,
  type QuestionAnswer,
} from '../model/lesson-question'
import { LessonText } from './LessonText'

export function QuestionBlock({
  ask,
  said,
  answer,
  listening,
  onDone,
}: {
  ask: LocalText
  said: LessonAnswer
  answer: QuestionAnswer
  listening: boolean
  onDone?: () => void
}) {
  const { t } = useTranslation('learn')
  const id = useId()
  const play = usePlay()
  const [state, dispatch] = useReducer(questionReducer, FRESH_QUESTION)
  const again = useRef<HTMLButtonElement>(null)
  const show = useRef<HTMLButtonElement>(null)
  const keys = questionKeys(state, answer)
  const count = chosenOf(state.chosen, answer)
  const choose = (key: Midi) => {
    if (state.stage === 'answer') return
    const event = { type: 'toggle', key, answer } as const
    const next = questionReducer(state, event)
    dispatch(event)
    if (next.stage === 'right') {
      play(answerSounds(said, next.chosen))
      onDone?.()
    }
  }
  useMidiKeyDown((key) => {
    if (listening) choose(key)
  })
  const microphone = useMicrophoneNotes(listening && state.stage === 'choosing', (key) => {
    if (!state.chosen.includes(key)) choose(key)
  })
  const hearing = microphone.listening.kind === 'on'
  const line =
    state.stage === 'right'
      ? t('question.right')
      : state.stage === 'wrong'
        ? t('question.wrong')
        : state.stage === 'answer'
          ? t('question.shown')
          : t('question.chosen', { ...count, count: count.total })
  return (
    <figure role="group" aria-labelledby={id} className="mt-2 flex flex-col gap-3">
      <div className="-mb-2 flex flex-col">
        <p id={id} className="flex min-h-11 items-center text-lg font-bold text-pretty">
          <span>
            <LessonText text={ask} />
          </span>
        </p>
        <div className="flex items-center gap-2">
          <p className="flex-1 text-sm text-muted-foreground">
            {microphone.listening.kind === 'refused'
              ? t(`question.microphone.${microphone.listening.problem}`)
              : hearing
                ? t('question.microphone.on')
                : t('question.onKeys')}
          </p>
          <Button
            variant="ghost"
            size="icon"
            aria-pressed={hearing}
            aria-label={t('question.microphone.label')}
            className="rounded-control text-muted-foreground aria-pressed:bg-muted aria-pressed:text-foreground"
            onClick={() => microphone.turn(!hearing)}
          >
            <Mic aria-hidden />
          </Button>
        </div>
      </div>
      <ExampleKeyboard
        shown={keys}
        within={questionRoom(answer)}
        selected={keys.selected}
        wrong={keys.wrong}
        onKeyPress={state.stage === 'answer' ? undefined : choose}
      />
      <div className="flex items-center gap-2 large-text:flex-wrap large-text:justify-end">
        <p
          role="status"
          data-stage={state.stage}
          className="flex-1 text-sm font-semibold text-muted-foreground large-text:basis-full data-[stage=right]:text-success data-[stage=wrong]:text-destructive"
        >
          {line}
        </p>
        {state.stage === 'choosing' && state.chosen.length === 0 ? null : (
          <Button
            ref={again}
            variant="ghost"
            className="px-3 text-subhead font-semibold text-link hover:bg-transparent hover:text-link"
            onClick={() => {
              flushSync(() => dispatch({ type: 'retry' }))
              show.current?.focus()
            }}
          >
            {t('question.again')}
          </Button>
        )}
        {state.stage === 'right' || state.stage === 'answer' ? null : (
          <Button
            ref={show}
            variant="outline"
            className="border-transparent bg-muted px-4 text-subhead hover:bg-(--hairline)"
            onClick={() => {
              flushSync(() => dispatch({ type: 'reveal' }))
              onDone?.()
              play(answerSounds(said, answer.keys))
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
