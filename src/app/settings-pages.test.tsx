import { act, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { SETTING_HOMES, type SettingKey, type SettingsPageId } from '@/entities/settings'
import { recordTake } from './testing/editor-gear'
import { renderApp } from './testing/render-app'

const PAGES: readonly (readonly [SettingsPageId, string, ...RegExp[]])[] = [
  ['general', '/settings/general'],
  ['connect-piano', '/settings/connect-piano'],
  ['player', '/play/bz5', /^View$/],
  ['piano-sheet', '/play/bz5', /^Piano keys$/],
  ['score-editor', '/edit/bz5', /^Recording$/],
  ['intervals', '/practice/intervals', /^Interval settings$/],
  ['progressions', '/practice/progressions/doo-wop', /^Progression settings$/],
  ['chord-player', '/practice/chord-player', /^Playback options$/],
  ['metronome', '/practice/metronome'],
  ['tuner', '/practice/tuner'],
  ['chord-finder', '/practice/chord-finder', /^Chord finder settings$/],
  ['trainers', '/practice/trainer/chords'],
  ['select-toolbar', '/settings/select-toolbar'],
  ['swipe-actions', '/settings/swipe-actions'],
]

async function openPageGear(user: ReturnType<typeof userEvent.setup>, name: RegExp | undefined) {
  await user.click(await screen.findByRole('button', { name }))
  return screen.findByRole('dialog', { name })
}

const isKey = (key: string): key is SettingKey => key in SETTING_HOMES

async function copyLayer(
  place: HTMLElement,
  user: ReturnType<typeof userEvent.setup>,
  pagesDeep = 0,
) {
  const layer = await screen.findByRole('dialog')
  layer.querySelectorAll('[data-setting]').forEach((row) => place.append(row.cloneNode(true)))
  await user.keyboard('{Escape}'.repeat(pagesDeep + 1))
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
}

async function openPlayerPlaces(user: ReturnType<typeof userEvent.setup>) {
  const place = document.createElement('div')
  for (const button of ['View', 'Playback options']) {
    await user.click(await screen.findByRole('button', { name: button }))
    await copyLayer(place, user)
  }
  await user.click(await screen.findByRole('button', { name: 'Playback options' }))
  await user.click(
    within(await screen.findByRole('dialog')).getByRole('button', { name: /^Audio/ }),
  )
  await copyLayer(place, user, 1)
  return place
}

async function openRecording(
  user: ReturnType<typeof userEvent.setup>,
  keyboard: Awaited<ReturnType<typeof renderApp>>['midi'],
) {
  act(() => keyboard.setStatus({ state: 'connected', devices: ['Keyboard'] }))
  await recordTake(user)
  return screen.findByRole('region', { name: 'Recording' })
}

async function openChordPlayerPlaces(user: ReturnType<typeof userEvent.setup>) {
  const place = document.createElement('div')
  const copy = async () => {
    const layer = await screen.findByRole('dialog')
    layer.querySelectorAll('[data-setting]').forEach((row) => place.append(row.cloneNode(true)))
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  }
  await user.click(await screen.findByRole('button', { name: 'Playback options' }))
  await copy()
  for (const row of [/^Chart/, /^MIDI/]) {
    await user.click(screen.getByRole('button', { name: 'Menu' }))
    await user.click(within(await screen.findByRole('dialog')).getByRole('button', { name: row }))
    await copy()
  }
  return place
}

describe('each setting drawn on its one home (R18, A10)', () => {
  it('draws on each Settings page only the settings whose home it is, none on two', async () => {
    const seen = new Map<string, SettingsPageId>()
    const user = userEvent.setup()
    for (const [page, path, ...rows] of PAGES) {
      const { unmount, midi } = await renderApp(path)
      let place: ParentNode = document
      if (page === 'chord-player') place = await openChordPlayerPlaces(user)
      else if (page === 'player') place = await openPlayerPlaces(user)
      else if (page === 'score-editor') place = await openRecording(user, midi)
      else if (rows.length > 0) place = await openPageGear(user, rows[0])
      else await screen.findByRole('heading', { level: 1 })
      const keys = [
        ...new Set(
          [
            ...place.querySelectorAll(rows.length > 0 ? '[data-setting]' : 'main [data-setting]'),
          ].map((row) => row.getAttribute('data-setting') ?? ''),
        ),
      ]
      expect(keys.length, page).toBeGreaterThan(0)
      for (const key of keys) {
        expect(isKey(key) ? SETTING_HOMES[key] : 'not a setting', `${key} on ${page}`).toBe(page)
        expect(seen.get(key), `${key} on ${page}`).toBeUndefined()
        seen.set(key, page)
      }
      unmount()
    }
  }, 30_000)
})
