import { describe, expect, it } from 'vitest'
import { type Midi, midi, note } from '@piano/music'
import { blankLesson, type LessonBlock } from '@/entities/lesson'
import {
  FRESH_QUESTION,
  questionAnswer,
  questionAnswers,
  questionKeys,
  questionReducer,
  questionRoom,
  answerSounds,
  whyWrong,
  type QuestionState,
  openQuestions,
} from './lesson-question'

const E4 = midi(64)
const G4 = midi(67)
const G_SHARP_4 = midi(68)
const B4 = midi(71)
const E3 = midi(52)
const C4 = midi(60)
const C5 = midi(72)

const tap = (chord: string, keys: readonly Midi[]): QuestionState => {
  const answer = questionAnswer({ chord })
  return keys.reduce<QuestionState>(
    (state, key) => questionReducer(state, { type: 'toggle', key, answer }),
    FRESH_QUESTION,
  )
}

describe('correcting a wrong answer', () => {
  it('lets the next key take the place of the wrong one', () => {
    expect(tap('E', [E4, G4, B4]).stage).toBe('wrong')
    expect(tap('E', [E4, G4, B4, G_SHARP_4])).toEqual({
      stage: 'right',
      chosen: [E4, B4, G_SHARP_4],
    })
  })

  it('keeps a right key that is played again', () => {
    expect(tap('E', [E4, G4, B4, E4, G_SHARP_4, B4]).stage).toBe('right')
  })

  it('adds the bass below a chord that only lacked it', () => {
    expect(tap('C/E', [C4, E4, G4]).stage).toBe('wrong')
    expect(tap('C/E', [C4, E4, G4, E3]).stage).toBe('right')
  })

  it('lets a higher key take the place of the wrong bass', () => {
    expect(tap('C/E', [C4, E4, G4, C5])).toEqual({ stage: 'right', chosen: [E4, G4, C5] })
  })

  it('takes the wrong bass away when it is pressed again', () => {
    expect(tap('C/E', [C4, E4, G4, C4])).toEqual({ stage: 'choosing', chosen: [E4, G4] })
  })
})

it('keeps a right answer right, whatever key is touched next', () => {
  expect(tap('E', [E4, G_SHARP_4, B4, G4])).toEqual({
    stage: 'right',
    chosen: [E4, G_SHARP_4, B4],
  })
})

describe('how an answer sounds', () => {
  const heard = (...args: Parameters<typeof answerSounds>) =>
    answerSounds(...args)
      .toSorted((a, b) => a.at - b.at)
      .map((sound) => sound.midi)

  it.each<[string, Parameters<typeof answerSounds>[0], readonly Midi[], readonly Midi[]]>([
    [
      'notes going down, from the top',
      { notes: ['G', 'E', 'C'], falling: true },
      [C4, G4, E4],
      [G4, E4, C4],
    ],
    [
      'notes going up, from the bottom',
      { notes: ['C', 'E', 'G'], rising: true },
      [G4, C4, E4],
      [C4, E4, G4],
    ],
    ['notes of no set order, as they were asked', { notes: ['E', 'C'] }, [C4, E4], [E4, C4]],
  ])('plays %s', (_, answer, chosen, keys) => {
    expect(heard(answer, chosen)).toEqual(keys)
  })

  it('plays a chord at once', () => {
    const sounds = answerSounds({ chord: 'C' }, [C4, E4, G4])
    expect(new Set(sounds.map(({ at }) => at)).size).toBe(1)
  })
})

describe('what a checked answer shows', () => {
  const answer = questionAnswer({ notes: ['C'] })
  const chose = (keys: readonly Midi[]): QuestionState => ({ stage: 'wrong', chosen: keys })

  it('turns the right key green', () => {
    expect(questionKeys({ stage: 'right', chosen: [C4] }, answer).marks.get(C4)?.tone).toBe('right')
  })

  it('names the key that is wrong', () => {
    expect(whyWrong(chose([E4]), answer)).toEqual({ played: [E4] })
  })

  it('asks for the bass when only the bass is wrong', () => {
    expect(whyWrong(chose([C4, E4, G4]), questionAnswer({ chord: 'C/E' }))).toEqual({
      lowest: note('E'),
    })
  })

  it('names no key that belongs to the answer but stands in the wrong place', () => {
    const rising = questionAnswer({ notes: ['C', 'E'], rising: true })
    expect(whyWrong(chose([E3, C4]), rising)).toBeNull()
  })
})

describe('where the keys of a question stand', () => {
  const written = (notes: string, clef: 'treble' | 'bass' = 'bass'): LessonBlock => ({
    kind: 'notes',
    clef,
    notes,
  })
  const asks = (...notes: string[]): LessonBlock => ({
    kind: 'question',
    ask: { en: 'Play it.', ru: 'Сыграйте.' },
    answer: { notes, rising: true },
  })
  const keysAsked = (...blocks: LessonBlock[]) => {
    const heading = { en: 'Bass clef', ru: 'Басовый ключ' }
    const lesson = { ...blankLesson('bass'), sections: [{ heading, blocks }] }
    return questionAnswers(lesson).get(`0.${blocks.length - 1}`)
  }

  it.each<[string, LessonBlock[], number[]]>([
    ['the note just written', [written('F3/1'), asks('F')], [53]],
    [
      'the row that holds them all, before a nearer one that holds the first',
      [written('G2 B2 D3 F3 A3/1'), written('A2 C3 E3 G3'), asks('G', 'B', 'D')],
      [43, 47, 50],
    ],
    [
      'the place nearest middle C, when they were written in two',
      [written('D4 E4 F4', 'treble'), written('B4 D5 F5', 'treble'), asks('D')],
      [62],
    ],
    [
      'where the whole answer is written, when a row holds its notes the other way',
      [written('G2 F2 E2 D2 C2/1'), written('C3/2 C2/2'), asks('C', 'C')],
      [36, 48],
    ],
    [
      'the first note, when no row holds them all',
      [written('D3/2. B2/4'), asks('D', 'F')],
      [50, 53],
    ],
    [
      'the octave of middle C, when the lesson never wrote them',
      [written('F3/1'), asks('C')],
      [60],
    ],
  ])('is %s', (_, blocks, keys) => {
    expect(keysAsked(...blocks)?.keys).toEqual(keys)
  })

  it('has room from the C below', () => {
    const answer = keysAsked(written('F3/1'), asks('F'))
    expect(answer && Math.min(...questionRoom(answer, []))).toBe(48)
  })
})

describe('the questions still open in a lesson', () => {
  const asked: LessonBlock = {
    kind: 'question',
    ask: { en: 'Play any C.', ru: 'Сыграйте любое до.' },
    answer: { notes: ['C'] },
  }
  const heading = { en: 'Try it', ru: 'Попробуйте' }
  const lesson = {
    ...blankLesson('questions'),
    sections: [
      { heading, blocks: [asked] },
      { heading, blocks: [] },
      { heading, blocks: [asked, asked] },
    ],
  }

  it.each([
    { read: [], answered: [], open: { count: 3, section: 0 } },
    { read: [0], answered: ['2.0'], open: { count: 1, section: 2 } },
    { read: [0], answered: ['2.0', '2.1'], open: null },
  ])('are $open after sections $read and answers $answered', ({ read, answered, open }) => {
    expect(openQuestions(lesson, read, new Set(answered))).toEqual(open)
  })
})
