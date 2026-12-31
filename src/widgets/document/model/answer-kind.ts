import type { LessonAnswer } from '@/entities/lesson'

export type AnswerKind = 'chord' | 'notes'
export type AnswerOrder = 'any' | 'rising' | 'falling'

export const answerKind = (answer: LessonAnswer): AnswerKind =>
  'chord' in answer ? 'chord' : 'notes'

export const answerText = (answer: LessonAnswer): string =>
  'chord' in answer ? answer.chord : answer.notes.join(' ')

export function answerAs(answer: LessonAnswer, kind: AnswerKind): LessonAnswer {
  if (answerKind(answer) === kind) return answer
  const root = /^[A-G][#b♯♭]?/.exec(answerText(answer))?.[0] ?? 'C'
  return kind === 'chord' ? { chord: root } : { notes: [root] }
}

export function answerOrder(answer: LessonAnswer): AnswerOrder {
  if ('chord' in answer) return 'any'
  return answer.rising ? 'rising' : answer.falling ? 'falling' : 'any'
}

export function answerInOrder(notes: readonly string[], order: AnswerOrder): LessonAnswer {
  if (order === 'rising') return { notes, rising: true }
  return order === 'falling' ? { notes, falling: true } : { notes }
}
