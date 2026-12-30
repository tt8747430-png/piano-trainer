import type { Midi } from '@piano/music'
import { useRef, type RefCallback } from 'react'
import { flushSync } from 'react-dom'
import { useMidiStroke } from '@/features/playback'

export interface AskedQuestion {
  readonly figure: HTMLElement
  readonly waiting: boolean
  play(key: Midi): void
}

const middleOf = (figure: HTMLElement): number => {
  const { top, bottom } = figure.getBoundingClientRect()
  return (top + bottom) / 2
}

const inSight = ({ figure }: AskedQuestion): boolean => {
  const middle = middleOf(figure)
  return middle > 0 && middle < window.innerHeight
}

function nextAsked(asked: ReadonlyMap<string, AskedQuestion>): string | null {
  const [next] = [...asked]
    .filter(([, question]) => question.waiting && inSight(question))
    .sort(([, one], [, other]) => middleOf(one.figure) - middleOf(other.figure))
  return next?.[0] ?? null
}

export function useQuestionTurn(): (id: string) => RefCallback<AskedQuestion> {
  const asked = useRef(new Map<string, AskedQuestion>())
  const turn = useRef<string | null>(null)
  useMidiStroke((key, held) => {
    if (held.size === 1) turn.current = nextAsked(asked.current)
    const question = turn.current === null ? undefined : asked.current.get(turn.current)
    if (question?.waiting) flushSync(() => question.play(key))
  })
  return (id) => (question) => {
    if (!question) return
    asked.current.set(id, question)
    return () => {
      asked.current.delete(id)
    }
  }
}
