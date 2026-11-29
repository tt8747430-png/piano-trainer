import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { SETTING_HOMES, type SettingKey, type SettingsPageId } from '@/entities/settings'
import { openGear } from './testing/editor-gear'
import { openPlayerGear } from './testing/player-gear'
import { renderApp } from './testing/render-app'

/**
 * Settings' own pages, by the page each is the home of (R18, R20): a route, or the rows that turn a
 * screen's gear to it (the score editor's, R32-B; the Player's, R32), or a Practice page's gear
 * opening its settings in place.
 */
const PAGES: readonly (readonly [SettingsPageId, string, ...RegExp[]])[] = [
  ['general', '/settings/general'],
  ['connect-piano', '/settings/connect-piano'],
  ['player', '/play/bz5', /^Score view/],
  ['player', '/play/bz5', /^Playback/],
  ['player', '/play/bz5', /^Staves/],
  ['score-editor', '/edit/bz5', /^Note input/],
  ['score-editor', '/edit/bz5', /^Recording/],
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

/** A Practice page's settings, opened in place from the gear its bar names by them. */
async function openPageGear(user: ReturnType<typeof userEvent.setup>, name: RegExp | undefined) {
  await user.click(await screen.findByRole('button', { name }))
  return screen.findByRole('dialog', { name })
}

const isKey = (key: string): key is SettingKey => key in SETTING_HOMES

/**
 * The Chord player's settings have no gear (R77): each stands where it acts, on a phone in Playback
 * options (Voicing) and ☰'s Chart (Written as) and MIDI (Follow a MIDI arranger). Each is opened in
 * turn and its rows copied into one place to read.
 */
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
  // Sixteen pages opened in turn: a suite's load slows each, so the walk has room (R32).
  it('draws on each Settings page only the settings whose home it is, none on two', async () => {
    const seen = new Map<string, SettingsPageId>()
    const user = userEvent.setup()
    for (const [page, path, ...rows] of PAGES) {
      const { unmount } = await renderApp(path)
      let place: ParentNode = document
      if (page === 'chord-player') place = await openChordPlayerPlaces(user)
      else if (rows.length > 0)
        place = path.startsWith('/play/')
          ? await openPlayerGear(user, ...rows)
          : path.startsWith('/practice/')
            ? await openPageGear(user, rows[0])
            : await openGear(user, ...rows)
      else await screen.findByRole('heading', { level: 1 })
      // A key drawn more than once on its own page (a volume a staff) counts once.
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
