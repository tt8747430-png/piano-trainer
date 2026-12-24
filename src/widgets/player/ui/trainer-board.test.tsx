import { describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import type { Question, TrainerRun } from '@/features/trainer'
import { createWebAudioOutput } from '@/shared/api/audio'
import { createWebArranger } from '@/shared/api/midi'
import { allLocalesReady } from '@/shared/i18n'
import { midi, parseNoteName } from '@/shared/lib/music'
import { ServicesProvider } from '@/shared/lib/services'
import '@/styles/index.css'
import { TrainerBoard } from './TrainerBoard'

await allLocalesReady()

const root = parseNoteName('C')
if (!root) throw new Error('C is a note')

const scale: Question = {
  mode: 'name-scale',
  root,
  keys: [60, 62, 64, 65, 67, 69, 71, 72].map(midi),
  kind: 'major',
  options: ['major', 'natural'],
}

const nothing = () => undefined

const asked = async (result: TrainerRun['round']['result']) => {
  const trainer: TrainerRun = {
    round: { question: scale, selected: [], result },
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
  await expect.element(page.getByRole('button', { name: 'C4' })).toBeVisible()
  return page.getByText('Played').elements().length
}

describe('a scale to name by ear', () => {
  it('keeps its keys dark until it is answered', async () => {
    expect(await asked(null)).toBe(0)
  })

  it('shows its keys once it is answered', async () => {
    expect(await asked({ kind: 'choice', chosen: 'natural', correct: false })).toBe(8)
  })
})
