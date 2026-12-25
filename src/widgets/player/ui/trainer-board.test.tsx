import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import type { Question, TrainerRun } from '@/features/trainer'
import { createWebAudioOutput } from '@/shared/api/audio'
import { createWebArranger } from '@/shared/api/midi'
import { allLocalesReady, i18n } from '@/shared/i18n'
import { midi, parseNoteName } from '@/shared/lib/music'
import { keyNamed } from '@/shared/lib/music/testing'
import { ServicesProvider } from '@/shared/lib/services'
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

const board = async (question: Question, result: TrainerRun['round']['result'] = null) => {
  const trainer: TrainerRun = {
    round: { question, selected: [], result },
    run: {
      rounds: 10,
      answered: [],
      shownAt: 0,
      streak: 0,
      bestStreak: 0,
      over: false,
    },
    number: 1,
    summary: null,
    toggleKey: nothing,
    pressKey: nothing,
    clear: nothing,
    check: nothing,
    choose: nothing,
    reveal: nothing,
    next: nothing,
    stop: nothing,
    again: nothing,
    review: nothing,
    hear: nothing,
    hearing: false,
  }
  await render(
    <ServicesProvider
      services={{ audio: createWebAudioOutput(), midi: null, arranger: createWebArranger() }}
    >
      <SettingsStoreProvider store={createSettingsStore()}>
        <TrainerBoard
          trainer={trainer}
          asks={{ kind: 'scales', kinds: ['major', 'natural'], descending: false }}
        />
      </SettingsStoreProvider>
    </ServicesProvider>,
  )
  await expect.element(page.getByRole('heading', { level: 2 })).toBeVisible()
}

const asked = async (result: TrainerRun['round']['result']) => {
  await board(scale, result)
  await expect.element(page.getByRole('button', { name: 'C4' })).toBeVisible()
  return page.getByText('Played').elements().length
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
    expect(await asked(null)).toBe(0)
  })

  it('shows its keys once it is answered', async () => {
    expect(await asked({ kind: 'choice', chosen: 'natural', correct: false })).toBe(8)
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

describe('the answer to a missed question', () => {
  const missed = { kind: 'choice', chosen: '3♯', correct: false } as const

  it('says only what was asked, not the question again', async () => {
    await board(signature('G', '1♯'), missed)
    await expect.element(page.getByText('Not quite: it’s 1 ♯', { exact: true })).toBeVisible()
  })

  it('says a key without signs in words', async () => {
    await board(signature('C', 'none'), missed)
    await expect
      .element(page.getByText('Not quite: it’s no sharps or flats', { exact: true }))
      .toBeVisible()
  })
})

describe('in Russian', () => {
  beforeEach(() => i18n.changeLanguage('ru'))
  afterEach(() => i18n.changeLanguage('en'))

  it('fits every word inside its button', async () => {
    await board(building)
    for (const name of ['Показать ответ', 'Сбросить', 'Проверить']) {
      const button = page.getByRole('button', { name }).element()
      const words = document.createRange()
      words.selectNodeContents(button)
      const [inner, outer] = [words.getBoundingClientRect(), button.getBoundingClientRect()]
      expect(inner.left).toBeGreaterThanOrEqual(outer.left + 6)
      expect(inner.right).toBeLessThanOrEqual(outer.right - 6)
    }
  })

  it('never breaks a note’s name over two lines', async () => {
    await board(building)
    expect(page.getByRole('heading', { level: 2 }).element().textContent).toContain(
      'си\u2060-\u2060бемоль',
    )
  })
})
