import type { ParseKeys } from 'i18next'
import { UserRound, type LucideIcon } from 'lucide-react'
import { queryMatcher } from '@piano/ui/lib'
import type { Paint } from '@piano/ui'
import { settingsGroupsFor, type SettingsPageEntry } from './settings-pages'

export type SettingText = ParseKeys<['settings', 'common', 'account']>

type AccountPath =
  | '/settings/account'
  | '/settings/account/profile'
  | '/settings/account/email'
  | '/settings/account/password'

declare module '@tanstack/history' {
  interface HistoryState {
    foundSetting?: string
  }
}

export interface SettingEntry {
  readonly label: SettingText
  readonly also?: readonly SettingText[]
  readonly to?: AccountPath | '/settings/connect-piano/bluetooth'
  readonly row?: string
  readonly signedIn?: true
  readonly finePointer?: true
}

export const SETTINGS_ON: Readonly<
  Record<SettingsPageEntry['to'] | '/settings/account', readonly SettingEntry[]>
> = {
  '/settings/general': [
    {
      label: 'settings:language.label',
      row: 'locale',
      also: ['settings:language.en', 'settings:language.ru'],
    },
    { label: 'settings:notes.middleC', row: 'keyboard.middleC', also: ['settings:notes.label'] },
    {
      label: 'settings:notes.naming',
      row: 'keyboard.noteNaming',
      also: [
        'settings:notes.namings.letters',
        'settings:notes.namings.syllables',
        'settings:notes.namings.german',
      ],
    },
    { label: 'settings:goal.row', row: 'dailyGoal', also: ['settings:goal.label'] },
    { label: 'settings:about.update.label', row: 'appUpdate' },
  ],
  '/settings/appearance': [
    {
      label: 'settings:theme.label',
      row: 'theme',
      also: [
        'settings:theme.system',
        'settings:theme.light',
        'settings:theme.dark',
        'settings:theme.darkMode',
      ],
    },
    { label: 'settings:textSize.system', row: 'systemTextSize' },
  ],
  '/settings/storage': [
    { label: 'settings:backup.save', row: 'backup.save', also: ['settings:backup.label'] },
    { label: 'settings:backup.restore', row: 'backup.restore', also: ['settings:backup.label'] },
    { label: 'settings:pianoSound.download', row: 'pianoSound.download' },
    { label: 'settings:progress.reset', row: 'progress.reset' },
  ],
  '/settings/privacy': [
    { label: 'account:privacy.show', row: 'profile.public', signedIn: true },
    { label: 'account:privacy.errorReports', row: 'errorReports' },
  ],
  '/settings/connect-piano': [
    { label: 'common:midi.listen', row: 'midi.listen' },
    { label: 'common:midiSettings.timing.label', row: 'midi.latency' },
    { label: 'common:midiSettings.input.suspend', row: 'midi.suspend' },
    { label: 'common:midiSettings.input.controllers', row: 'midi.filterControllers' },
    { label: 'common:midiSettings.input.softest', row: 'midi.softest' },
    { label: 'common:midi.soundFromApp', row: 'midi.sound' },
    { label: 'common:midiSettings.chordWindow.label', row: 'midi.chordWindow' },
    { label: 'common:midiSettings.commands.label', row: 'midi.commands' },
    { label: 'settings:pages.computerKeys', row: 'keyboard.computerKeys', finePointer: true },
    {
      label: 'common:shortcuts.title',
      row: 'keyboard.shortcuts',
      also: ['settings:pages.computerKeys'],
      finePointer: true,
    },
    { label: 'common:midiSettings.bluetooth.connect', to: '/settings/connect-piano/bluetooth' },
  ],
  '/settings/select-toolbar': [],
  '/settings/swipe-actions': [
    { label: 'settings:bars.swipeRight' },
    { label: 'settings:bars.swipeLeft' },
  ],
  '/settings/how-to-use': [],
  '/settings/feedback': [],
  '/settings/about': [
    { label: 'settings:help.privacy', row: 'about.privacy' },
    { label: 'settings:help.terms', row: 'about.terms' },
    { label: 'settings:aboutPage.credits', row: 'about.credits' },
  ],
  '/settings/account': [
    {
      label: 'settings:accountPage.editProfile',
      to: '/settings/account/profile',
      signedIn: true,
    },
    { label: 'settings:accountPage.email', to: '/settings/account/email', signedIn: true },
    { label: 'settings:accountPage.password', to: '/settings/account/password', signedIn: true },
    { label: 'settings:sync.now', row: 'sync.now', also: ['settings:sync.label'], signedIn: true },
    { label: 'settings:accountPage.signOut', row: 'account.signOut', signedIn: true },
    { label: 'settings:accountPage.delete.confirm', row: 'account.delete', signedIn: true },
  ],
}

export interface SearchedPage {
  readonly to: keyof typeof SETTINGS_ON
  readonly title: SettingText
  readonly icon: LucideIcon
  readonly paint: Paint
  readonly settings: readonly SettingEntry[]
}

const searchedOn = (touch: boolean): readonly SearchedPage[] => [
  ...settingsGroupsFor(touch).flatMap(({ pages }) =>
    pages.map(({ to, title, icon, paint }) => ({
      to,
      title: `settings:${title}` as const,
      icon,
      paint,
      settings: SETTINGS_ON[to],
    })),
  ),
  {
    to: '/settings/account',
    title: 'settings:accountPage.title',
    icon: UserRound,
    paint: 'yellow',
    settings: SETTINGS_ON['/settings/account'],
  },
]

interface SettingsReader {
  readonly signedIn: boolean
  readonly touch: boolean
  readonly finePointer: boolean
}

export const settingsOpenTo = ({
  signedIn,
  touch,
  finePointer,
}: SettingsReader): readonly SearchedPage[] =>
  searchedOn(touch).map((page) => ({
    ...page,
    settings: page.settings.filter(
      (setting) => (signedIn || !setting.signedIn) && (finePointer || !setting.finePointer),
    ),
  }))

export function findSettings(
  query: string,
  reader: SettingsReader,
  read: (text: SettingText) => string,
): readonly SearchedPage[] {
  const pages = settingsOpenTo(reader)
  const wordsOf = (searched: SearchedPage | SettingEntry) =>
    'title' in searched
      ? [read(searched.title)]
      : [searched.label, ...(searched.also ?? [])].map(read)
  const matches = queryMatcher<SearchedPage | SettingEntry>(
    [...pages, ...pages.flatMap((page) => page.settings)],
    wordsOf,
    query,
  )
  return pages.flatMap((page) => {
    const settings = page.settings.filter(matches)
    return settings.length > 0 || matches(page) ? [{ ...page, settings }] : []
  })
}

export const settingLink = (page: SearchedPage, setting?: SettingEntry) => ({
  to: setting?.to ?? page.to,
  ...(setting?.row !== undefined && { state: { foundSetting: setting.row } }),
})
