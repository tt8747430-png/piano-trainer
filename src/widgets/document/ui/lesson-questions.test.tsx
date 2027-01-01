import { expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { blankLesson, type Lesson } from '@/entities/lesson'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import { createWebAudioOutput } from '@/shared/api/audio'
import { createWebArranger } from '@/shared/api/midi'
import { pretendKeyboard } from '@/shared/api/midi/testing/port'
import { allLocalesReady } from '@/shared/i18n'
import { midi } from '@piano/music'
import { ServicesProvider } from '@/shared/lib/services'
import '@/styles/index.css'
import { LessonSections } from './LessonView'

await allLocalesReady()

const question = (name: string, chord: string) =>
  ({
    kind: 'question',
    ask: { en: `Play ${name}.`, ru: `Сыграйте ${name}.` },
    answer: { chord },
  }) as const

const LESSON: Lesson = {
  ...blankLesson('two-questions'),
  sections: [
    { heading: { en: 'Try it', ru: '' }, blocks: [question('C', 'C'), question('G', 'G')] },
  ],
}

async function asked(listening = 0) {
  const keyboard = pretendKeyboard()
  const { container } = await render(
    <ServicesProvider
      services={{
        audio: createWebAudioOutput(),
        midi: keyboard.port,
        arranger: createWebArranger(),
      }}
    >
      <SettingsStoreProvider store={createSettingsStore()}>
        <LessonSections lesson={LESSON} listening={listening} />
      </SettingsStoreProvider>
    </ServicesProvider>,
  )
  const strike = (...keys: number[]) => {
    for (const key of keys) keyboard.press(midi(key))
    for (const key of keys) keyboard.lift(midi(key))
  }
  const stages = () =>
    [...container.querySelectorAll('[data-stage]')].map((each) => each.getAttribute('data-stage'))
  const inSight = (question: number, ...keys: number[]) => {
    const figure = container.querySelectorAll('figure')[question]
    const view = figure?.querySelector('[data-slot="keys-scroller"]')?.getBoundingClientRect()
    return keys.every((key) => {
      const drawn = figure?.querySelector(`[data-midi="${key}"]`)?.getBoundingClientRect()
      return view && drawn && drawn.left >= view.left - 1 && drawn.right <= view.right + 1
    })
  }
  return { strike, stages, inSight, lines: () => container.textContent }
}

it('sends the played keys to one question at a time, in order', async () => {
  const { strike, stages } = await asked()
  strike(60, 64, 67, 72)
  await expect.poll(stages).toEqual(['right', 'choosing'])
  strike(55, 59, 62)
  await expect.poll(stages).toEqual(['right', 'right'])
  strike(60, 61)
  await expect.poll(stages).toEqual(['right', 'right'])
})

it('hears the played keys for a question in sight while another section is being read', async () => {
  const { strike, stages } = await asked(1)
  strike(60, 64, 67)
  await expect.poll(stages).toEqual(['right', 'choosing'])
})

it('keeps a key chosen when it is played again', async () => {
  const { strike, stages, lines } = await asked()
  strike(60, 64)
  await expect.poll(lines).toContain('2 of 3 notes')
  strike(60, 64, 67)
  await expect.poll(stages).toEqual(['right', 'choosing'])
})

it('shows an answer played in another octave', async () => {
  const { strike, stages, inSight } = await asked()
  strike(36, 52, 55)
  await expect.poll(stages).toEqual(['right', 'choosing'])
  await expect.poll(() => inSight(0, 36, 52, 55)).toBe(true)
})
