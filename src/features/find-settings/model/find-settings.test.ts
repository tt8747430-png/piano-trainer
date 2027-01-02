import { describe, expect, it } from 'vitest'
import en from '@/shared/i18n/locales/en/settings.json'
import ru from '@/shared/i18n/locales/ru/settings.json'
import { isRecord } from '@/shared/lib'
import { findSettings, SETTINGS_ON } from './find-settings'
import { settingsGroupsFor } from './settings-pages'

const reader = (words: unknown) => (text: string) => {
  const [space, path = ''] = text.split(':')
  if (space !== 'settings') return text
  const word = path
    .split('.')
    .reduce<unknown>((at, key) => (isRecord(at) ? at[key] : undefined), words)
  if (typeof word !== 'string') throw new Error(`No words for ${text}`)
  return word
}
const found = (
  query: string,
  words: unknown = en,
  signedIn = true,
  touch = true,
  finePointer = true,
) =>
  findSettings(query, { signedIn, touch, finePointer }, reader(words)).map(({ to, settings }) => [
    to,
    ...settings.map(({ label }) => label),
  ])

describe('searching the settings', () => {
  it('finds a setting by its own name, with the page it is on', () => {
    expect(found('daily goal')).toEqual([['/settings/general', 'settings:goal.row']])
    expect(found('цель', ru)).toEqual([['/settings/general', 'settings:goal.row']])
  })

  it('finds a setting by one of its choices', () => {
    expect(found('dark')).toEqual([['/settings/appearance', 'settings:theme.label']])
    expect(found('тёмная', ru)).toEqual([['/settings/appearance', 'settings:theme.label']])
  })

  it('finds the theme by the name other apps give it', () => {
    expect(found('dark mode')).toEqual([['/settings/appearance', 'settings:theme.label']])
    expect(found('тёмный режим', ru)).toEqual([['/settings/appearance', 'settings:theme.label']])
  })

  it('forgives one slip when nothing matches exactly', () => {
    expect(found('langauge')).toEqual([['/settings/general', 'settings:language.label']])
  })

  it('points at the row of every setting on General and Appearance', () => {
    const entries = [...SETTINGS_ON['/settings/general'], ...SETTINGS_ON['/settings/appearance']]
    expect(entries.filter(({ row }) => row === undefined)).toEqual([])
  })

  it('lists the switch that turns a MIDI keyboard on', () => {
    expect(SETTINGS_ON['/settings/connect-piano'].map(({ label }) => label)).toContain(
      'common:midi.listen',
    )
  })

  it('finds a setting by the group it stands in', () => {
    expect(found('notes')).toEqual([
      ['/settings/general', 'settings:notes.middleC', 'settings:notes.naming'],
    ])
  })

  it('finds the computer keyboard and its shortcuts only where their page shows them, beside a mouse', () => {
    const place = [
      '/settings/connect-piano',
      'settings:pages.computerKeys',
      'common:shortcuts.title',
    ]
    expect(found('computer keyboard')).toEqual([place])
    expect(found('computer keyboard', en, true, true, false)).toEqual([])
  })

  it('finds Sync now on the account page, where its row is', () => {
    expect(found('sync now')).toEqual([['/settings/account', 'settings:sync.now']])
  })

  it('finds a page by its title', () => {
    expect(found('selection')).toEqual([['/settings/select-toolbar']])
    expect(found('selection', en, true, false)).toEqual([])
  })

  it('lists Privacy among the pages, for a guest too', () => {
    const listed = settingsGroupsFor(false).flatMap(({ pages }) => pages.map(({ to }) => to))
    expect(listed).toContain('/settings/privacy')
    expect(found('privacy', en, false, false).map(([to]) => to)).toContain('/settings/privacy')
  })

  it('finds where an account is deleted, once signed in', () => {
    const place = ['/settings/account', 'settings:accountPage.delete.confirm']
    expect(found('delete account')).toEqual([place])
    expect(found('удалить аккаунт', ru)).toEqual([place])
    expect(found('delete account', en, false)).toEqual([])
  })

  it('leaves out what needs an account while signed out', () => {
    expect(found('password')).toEqual([['/settings/account', 'settings:accountPage.password']])
    expect(found('password', en, false)).toEqual([])
  })
})
