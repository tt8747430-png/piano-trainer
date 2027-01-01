import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { cleanup, render } from 'vitest-browser-react'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import type { Question, TrainerRun } from '@/features/trainer'
import { createWebAudioOutput } from '@/shared/api/audio'
import { createWebArranger } from '@/shared/api/midi'
import { allLocalesReady, i18n } from '@/shared/i18n'
import { elementIn } from '@piano/ui/lib'
import { midi, parseNoteName, spellChord } from '@piano/music'
import { keyNamed } from '@piano/music/testing'
import { ServicesProvider } from '@/shared/lib/services'
import { ShortcutsProvider } from '@piano/ui/lib'
import '@/styles/index.css'
import { TrainerBoard } from './TrainerBoard'

await allLocalesReady()

const noteNamed = (name: string) => {
  const note = parseNoteName(name)
  if (!note) throw new Error(`${name} is a note`)
  return note
}
const root = noteNamed('C')

const scale: Question = {
  mode: 'name-scale',
  root,
  keys: [60, 62, 64, 65, 67, 69, 71, 72].map(midi),
  kind: 'major',
  options: ['major', 'natural'],
}

const note: Question = { mode: 'read-note', key: midi(53), spelled: noteNamed('F'), clef: 'bass' }

const building: Question = { mode: 'build-scale', root: noteNamed('Bb'), kind: 'major', notes: [] }

const signature = (tonic: string, answer: string): Question => ({
  mode: 'key-signature',
  ask: 'count',
  key: keyNamed(tonic),
  options: ['none', '1♯', '2♯', '3♯'],
  answer,
})

const nothing = () => undefined

const boardOf = (
  question: Question,
  result: TrainerRun['round']['result'] = null,
  selected: TrainerRun['round']['selected'] = [],
  reveal: TrainerRun['reveal'] = nothing,
  next: TrainerRun['next'] = nothing,
) => {
  const trainer: TrainerRun = {
    round: { question, selected, result },
    run: {
      rounds: 10,
      answered: [],
      shownAt: 0,
      streak: 0,
      bestStreak: 0,
      over: false,
      review: false,
    },
    number: 1,
    summary: null,
    toggleKey: nothing,
    pressKey: nothing,
    playKeys: nothing,
    clear: nothing,
    check: nothing,
    choose: nothing,
    reveal,
    next,
    stop: nothing,
    again: nothing,
    review: nothing,
    hear: nothing,
    hearing: false,
  }
  return (
    <ServicesProvider
      services={{ audio: createWebAudioOutput(), midi: null, arranger: createWebArranger() }}
    >
      <SettingsStoreProvider store={createSettingsStore()}>
        <TrainerBoard
          trainer={trainer}
          asks={{ kind: 'scales', kinds: ['major', 'natural'], descending: false }}
        />
      </SettingsStoreProvider>
    </ServicesProvider>
  )
}

const board = async (...round: Parameters<typeof boardOf>) => {
  const shown = await render(boardOf(...round))
  await expect.element(page.getByRole('heading', { level: 2 })).toBeVisible()
  return shown
}

const scaleKeys = async (result: TrainerRun['round']['result']) => {
  await board(scale, result)
  const tonic = page.getByRole('button', { name: 'C4' })
  await expect.element(tonic).toBeVisible()
  return { tonic, third: page.getByRole('button', { name: 'E4' }) }
}

const middleOf = (elements: readonly Element[]) => {
  const boxes = elements.map((each) => each.getBoundingClientRect())
  return (
    (Math.min(...boxes.map(({ left }) => left)) + Math.max(...boxes.map(({ right }) => right))) / 2
  )
}
const middleOfPage = () => document.documentElement.clientWidth / 2

describe('a scale to name by ear', () => {
  it('keeps its keys dark until it is answered', async () => {
    const { tonic, third } = await scaleKeys(null)
    await expect.element(tonic).not.toHaveAccessibleDescription()
    await expect.element(third).not.toHaveAccessibleDescription()
  })

  it('names its notes, and the tonic among them, once it is answered', async () => {
    const answered = { kind: 'choice', chosen: 'natural', correct: false } as const
    const { tonic, third } = await scaleKeys(answered)
    await expect.element(tonic).toHaveAccessibleDescription('Tonic, C')
    await expect.element(third).toHaveAccessibleDescription('E')
  })
})

describe('a chord to name', () => {
  const chord: Question = {
    mode: 'name-chord',
    root,
    quality: 'maj',
    symbol: 'C',
    tones: spellChord(root, 'maj'),
    inversion: 1,
    options: ['C', 'Cm'],
    heard: false,
    arpeggio: false,
  }
  const colouredHeads = () => document.querySelectorAll('g.note[class*="role-"]').length

  it('gives no root away by its colours, then shows each note in its own', async () => {
    const shown = await board(chord)
    await expect.poll(() => document.querySelectorAll('g.note').length, { timeout: 10_000 }).toBe(3)
    expect(colouredHeads()).toBe(0)
    await shown.rerender(boardOf(chord, { kind: 'choice', chosen: 'C', correct: true }))
    await expect.poll(colouredHeads, { timeout: 10_000 }).toBe(3)
    expect(page.getByText('Played').elements()).toHaveLength(0)
  })
})

describe('a flashcard', () => {
  const card: Question = {
    mode: 'interval-card',
    show: 'name',
    interval: 'M3',
    low: midi(60),
    high: midi(64),
    lowNote: noteNamed('C'),
    highNote: noteNamed('E'),
    way: 'up',
  }

  it('turns over when the card itself is tapped', async () => {
    const reveal = vi.fn()
    await board(card, null, [], reveal)
    await page.getByRole('figure').click()
    expect(reveal).toHaveBeenCalledOnce()
  })

  it('goes to the next card when the turned one is tapped, but not by the same double tap', async () => {
    const next = vi.fn()
    await render(boardOf(card, { kind: 'revealed', correct: true }, [], undefined, next))
    await page.getByRole('figure').click()
    expect(next).toHaveBeenCalledOnce()
    await page.getByRole('figure').click({ clickCount: 2 })
    expect(next).toHaveBeenCalledTimes(2)
  })

  it('turns over with Space', async () => {
    const reveal = vi.fn()
    await render(<ShortcutsProvider>{boardOf(card, null, [], reveal)}</ShortcutsProvider>)
    await expect.element(page.getByRole('heading', { level: 2 })).toBeVisible()
    await userEvent.keyboard(' ')
    expect(reveal).toHaveBeenCalledOnce()
  })
})

describe('a question on the page', () => {
  it('puts two answers in the middle, under the question', async () => {
    await board(scale)
    const answers = page.getByRole('group', { name: 'Answers' }).getByRole('button').elements()
    expect(answers).toHaveLength(2)
    expect(middleOf(answers)).toBeCloseTo(middleOfPage(), 0)
  })

  it('puts the staff in the middle, under the question', async () => {
    await board(note)
    const staff = () => document.querySelector('figure svg')
    await expect.poll(staff).not.toBeNull()
    const drawn = staff()
    if (!drawn) throw new Error('the staff is drawn')
    expect(Math.abs(middleOf([drawn]) - middleOfPage())).toBeLessThan(3)
  })
})

describe('on a phone turned on its side', () => {
  const size = { width: window.innerWidth, height: window.innerHeight }
  const ROOM_UNDER_THE_BARS = 242
  beforeEach(() => page.viewport(844, 390))
  afterEach(() => page.viewport(size.width, size.height))

  it.each([
    ['a note to read', note, null],
    ['a scale to build', building, null],
    [
      'an answered scale by ear',
      scale,
      { kind: 'choice', chosen: 'natural', correct: false } as const,
    ],
    [
      'an answered key signature',
      signature('G', '1♯'),
      { kind: 'choice', chosen: '3♯', correct: false } as const,
    ],
  ])('keeps %s, its keys and its buttons on one screen', async (_, question, result) => {
    await board(question, result)
    if (question.mode === 'read-note')
      await expect
        .poll(() => document.querySelector('figure svg'), { timeout: 10_000 })
        .not.toBeNull()
    const shown = page.getByRole('heading', { level: 2 }).element().closest('section')
    if (!shown) throw new Error('the board is shown')
    expect(shown.getBoundingClientRect().height).toBeLessThanOrEqual(ROOM_UNDER_THE_BARS)
  })
})

describe('the answer to a missed question', () => {
  const missed = { kind: 'choice', chosen: '3♯', correct: false } as const

  it('says only what was asked, not the question again', async () => {
    await board(signature('G', '1♯'), missed)
    await expect
      .element(page.getByText('Not quite. The answer: 1 ♯', { exact: true }))
      .toBeVisible()
  })

  it('names an interval without its notes, which the line below gives', async () => {
    await board(
      {
        mode: 'name-interval',
        interval: 'm2',
        low: midi(60),
        high: midi(61),
        lowNote: noteNamed('C'),
        highNote: noteNamed('Db'),
        way: 'up',
        heard: false,
        options: ['m2', 'M3'],
      },
      { kind: 'choice', chosen: 'M3', correct: false },
    )
    await expect
      .element(page.getByText('Not quite. The answer: minor second', { exact: true }))
      .toBeVisible()
  })

  it('gives only the note to play, with its octave, when an interval was to be built', async () => {
    await board(
      {
        mode: 'build-interval',
        interval: 'm2',
        low: midi(60),
        high: midi(61),
        lowNote: noteNamed('C'),
        highNote: noteNamed('Db'),
        way: 'up',
      },
      { kind: 'shown', correct: false },
    )
    await expect.element(page.getByText('The answer: D♭4', { exact: true })).toBeVisible()
  })

  it('says a key without signs in words', async () => {
    await board(signature('C', 'none'), missed)
    await expect
      .element(page.getByText('Not quite. The answer: no sharps or flats', { exact: true }))
      .toBeVisible()
  })
})

describe('the answer buttons', () => {
  it('leave the keyboard where it was when Next appears', async () => {
    const heightOf = () =>
      document.querySelector('[data-slot="trainer-board"]')?.getBoundingClientRect().height
    await board(scale)
    const before = heightOf()
    await cleanup()
    await board(scale, { kind: 'shown', correct: false })
    await expect.element(page.getByRole('button', { name: 'Next' })).toBeVisible()
    expect(heightOf()).toBe(before)
  })

  it('leave the keyboard where it was on a phone turned on its side', async () => {
    const size = { width: window.innerWidth, height: window.innerHeight }
    await page.viewport(874, 340)
    const keysTop = async (result: Parameters<typeof board>[1]) => {
      await board(building, result)
      const section = elementIn(document, '[data-slot="trainer-board"]', HTMLElement)
      section?.style.setProperty('flex', '0 0 230px')
      const top = page.getByRole('button', { name: 'C4' }).element().getBoundingClientRect().top
      await cleanup()
      return top
    }
    try {
      const before = await keysTop(null)
      expect(await keysTop({ kind: 'shown', correct: false })).toBe(before)
    } finally {
      await page.viewport(size.width, size.height)
    }
  })

  it('stay where they were on a phone turned on its side when one is chosen', async () => {
    const size = { width: window.innerWidth, height: window.innerHeight }
    await page.viewport(667, 375)
    const placesOf = async (result: Parameters<typeof board>[1]) => {
      const { container } = await board(signature('G', '1♯'), result)
      container.style.cssText = 'display: flex; flex-direction: column; height: 300px'
      const answers = elementIn(document, '[aria-label="Answers"]', HTMLElement)
      const places = [...(answers?.children ?? [])].map((each) => {
        const { left, top, width } = each.getBoundingClientRect()
        return [left, top, width].map(Math.round)
      })
      await cleanup()
      return places
    }
    try {
      const before = await placesOf(null)
      expect(before).toHaveLength(4)
      expect(await placesOf({ kind: 'choice', chosen: '2♯', correct: false })).toEqual(before)
    } finally {
      await page.viewport(size.width, size.height)
    }
  })

  it('stay under a question that holds its place on a low phone turned on its side', async () => {
    const size = { width: window.innerWidth, height: window.innerHeight }
    await page.viewport(667, 331)
    const questionTop = async (result: Parameters<typeof board>[1]) => {
      const { container } = await board(signature('G', '1♯'), result)
      container.style.cssText = 'display: flex; flex-direction: column; height: 300px'
      const top = page.getByRole('heading', { level: 2 }).element().getBoundingClientRect().top
      await cleanup()
      return Math.round(top)
    }
    try {
      const before = await questionTop(null)
      expect(await questionTop({ kind: 'choice', chosen: '2♯', correct: false })).toBe(before)
    } finally {
      await page.viewport(size.width, size.height)
    }
  })

  it('stand in one row on a phone turned on its side, before and after the answer', async () => {
    const size = { width: window.innerWidth, height: window.innerHeight }
    await page.viewport(874, 402)
    const rowsOf = async (result: Parameters<typeof board>[1]) => {
      await board(signature('G', '1♯'), result)
      const answers = elementIn(document, '[aria-label="Answers"]', HTMLElement)
      const rows = new Set(
        [...(answers?.children ?? [])].map((each) => each.getBoundingClientRect().top),
      )
      await cleanup()
      return rows.size
    }
    try {
      expect(await rowsOf(null)).toBe(1)
      expect(await rowsOf({ kind: 'choice', chosen: '1♯', correct: true })).toBe(1)
    } finally {
      await page.viewport(size.width, size.height)
    }
  })

  it('offer the answer until a key is chosen, then Clear', async () => {
    await board(building)
    await expect.element(page.getByRole('button', { name: 'Check' })).toBeDisabled()
    await expect.element(page.getByRole('button', { name: 'Clear' })).not.toBeInTheDocument()
    await cleanup()
    await board(building, null, [midi(58)])
    await expect.element(page.getByRole('button', { name: 'Clear' })).toBeVisible()
    await expect.element(page.getByRole('button', { name: 'Show answer' })).not.toBeInTheDocument()
    await expect.element(page.getByRole('button', { name: 'Check' })).toBeEnabled()
  })
})

describe('in Russian', () => {
  beforeEach(() => i18n.changeLanguage('ru'))
  afterEach(() => i18n.changeLanguage('en'))

  const expectWordsInside = (names: readonly string[]) => {
    for (const name of names) {
      const button = page.getByRole('button', { name }).element()
      const words = document.createRange()
      words.selectNodeContents(button)
      const [inner, outer] = [words.getBoundingClientRect(), button.getBoundingClientRect()]
      expect(inner.left).toBeGreaterThanOrEqual(outer.left + 6)
      expect(inner.right).toBeLessThanOrEqual(outer.right - 6)
    }
  }

  it('fits every word inside its button', async () => {
    await board(building)
    expectWordsInside(['Показать ответ', 'Проверить'])
    await cleanup()
    await board(building, null, [midi(58)])
    expectWordsInside(['Сбросить', 'Проверить'])
  })

  it('fits every word inside its button on a phone turned on its side', async () => {
    const size = { width: window.innerWidth, height: window.innerHeight }
    await page.viewport(844, 390)
    try {
      await board(building)
      expectWordsInside(['Показать ответ', 'Проверить'])
      await cleanup()
      await board(building, null, [midi(58)])
      expectWordsInside(['Сбросить', 'Проверить'])
    } finally {
      await page.viewport(size.width, size.height)
    }
  })

  it('keeps the question and every answer whole with letters twice as big', async () => {
    const size = { width: window.innerWidth, height: window.innerHeight }
    await page.viewport(201, 700)
    document.documentElement.style.setProperty('--spacing', '2.5px')
    try {
      await board(scale)
      expectWordsInside(['Мажор', 'Натуральный минор'])
      await cleanup()
      await board(building)
      expectWordsInside(['Показать ответ', 'Проверить'])
      await cleanup()
      await board(building, null, [midi(58)])
      expectWordsInside(['Сбросить', 'Проверить'])
      const words = document.createRange()
      words.selectNodeContents(page.getByRole('heading', { level: 2 }).element())
      expect(words.getBoundingClientRect().left).toBeGreaterThanOrEqual(0)
      expect(words.getBoundingClientRect().right).toBeLessThanOrEqual(201)
    } finally {
      document.documentElement.style.removeProperty('--spacing')
      await page.viewport(size.width, size.height)
    }
  })

  it('never breaks a note’s name over two lines', async () => {
    await board(building)
    expect(page.getByRole('heading', { level: 2 }).element().textContent).toContain(
      'си\u2060-\u2060бемоль',
    )
  })
})

describe('the keys a question lights', () => {
  const size = { width: window.innerWidth, height: window.innerHeight }
  beforeEach(() => page.viewport(390, 844))
  afterEach(() => page.viewport(size.width, size.height))

  const major = (name: string): Question => ({
    mode: 'name-chord',
    root: noteNamed(name),
    quality: 'maj',
    symbol: name,
    tones: spellChord(noteNamed(name), 'maj'),
    inversion: null,
    options: [name, `${name}m`],
    heard: false,
    arpeggio: false,
  })

  it('are all in view before it is answered, in every round', async () => {
    const { rerender } = await board(major('F'))
    await rerender(boardOf(major('G')))
    const top = page.getByRole('button', { name: 'D5' }).element()
    let keyboard = top.parentElement
    while (keyboard && keyboard.scrollWidth <= keyboard.clientWidth)
      keyboard = keyboard.parentElement
    const edge = keyboard?.getBoundingClientRect().right ?? 0
    await expect.poll(() => top.getBoundingClientRect().right).toBeLessThanOrEqual(edge)
  })
})

it('takes the focus to the first question when the button that began the round is gone', async () => {
  await board(scale)
  await expect.element(page.getByRole('heading', { level: 2 })).toHaveFocus()
})

it('leaves the focus on a control in use elsewhere on the page', async () => {
  const outside = document.createElement('button')
  document.body.append(outside)
  outside.focus()
  await board(scale)
  expect(document.activeElement).toBe(outside)
  outside.remove()
})
