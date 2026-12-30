import type { Midi } from '@piano/music'
import { useEffect, useRef, type RefCallback } from 'react'
import { flushSync } from 'react-dom'
import { useServices } from '@/shared/lib/services'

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
  const { midi } = useServices()
  const asked = useRef(new Map<string, AskedQuestion>())
  useEffect(() => {
    const held = new Set<Midi>()
    let turn: string | null = null
    return midi?.onNote((event) => {
      if (!event.on) {
        held.delete(event.midi)
        return
      }
      if (held.size === 0) turn = nextAsked(asked.current)
      held.add(event.midi)
      const question = turn === null ? undefined : asked.current.get(turn)
      if (question?.waiting) flushSync(() => question.play(event.midi))
    })
  }, [midi])
  return (id) => (question) => {
    if (!question) return
    asked.current.set(id, question)
    return () => {
      asked.current.delete(id)
    }
  }
}
