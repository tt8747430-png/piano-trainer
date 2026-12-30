import { expect, it } from 'vitest'
import { missedAnswers } from './missed-answers'

it('names each missed answer once, the most missed first, else as they came', () => {
  const missed = ['D', 'E', 'E♭', 'E♭', 'F♯', 'E♭', 'F♯', 'B']
  expect(missedAnswers(missed, (each) => each)).toEqual([
    { question: 'E♭', answer: 'E♭', times: 3 },
    { question: 'F♯', answer: 'F♯', times: 2 },
    { question: 'D', answer: 'D', times: 1 },
    { question: 'E', answer: 'E', times: 1 },
    { question: 'B', answer: 'B', times: 1 },
  ])
})
