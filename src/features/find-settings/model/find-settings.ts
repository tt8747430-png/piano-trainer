import type { ParseKeys } from 'i18next'
import { UserRound, type LucideIcon } from 'lucide-react'
import { matchesQuery } from '@piano/ui/lib'
import type { Paint } from '@piano/ui'
import { settingsGroupsFor, type SettingsPageEntry } from './settings-pages'

export type SettingText = ParseKeys<['settings', 'common', 'account']>

type AccountPath =
  | '/settings/account'
  | '/settings/account/profile'
  | '/settings/account/email'
  | '/settings/account/password'

export interface SettingEntry {
  readonly label: SettingText
  readonly also?: readonly SettingText[]
  readonly to?: AccountPath | '/settings/connect-piano/bluetooth'
  readonly signedIn?: true
}

export const SETTINGS_ON: Readonly<
  Record<SettingsPageEntry['to'] | '/settings/account', readonly SettingEntry[]>
> = {
  '/settings/general': [
    { label: 'settings:language.label', also: ['settings:language.en', 'settings:language.ru'] },
    { label: 'settings:notes.middleC', also: ['settings:notes.label'] },
    {
      label: 'settings:notes.naming',
      also: [
        'settings:notes.namings.letters',
        'settings:notes.namings.syllables',
        'settings:notes.namings.german',
      ],
    },
    { label: 'settings:goal.row', also: ['settings:goal.label'] },
    { label: 'settings:about.update.label' },
  ],
  '/settings/appearance': [
    {
      label: 'settings:theme.label',
      also: [
        'settings:theme.system',
        'settings:theme.light',
        'settings:theme.dark',
        'settings:theme.darkMode',
      ],
    },
    { label: 'settings:textSize.system' },
  ],
  '/settings/storage': [
    { label: 'settings:backup.save', also: ['settings:backup.label'] },
    { label: 'settings:backup.restore', also: ['settings:backup.label'] },
    { label: 'settings:pianoSound.download' },
    { label: 'settings:sync.now', also: ['settings:sync.label'], signedIn: true },
    { label: 'settings:progress.reset' },
  ],
  '/settings/privacy': [
    { label: 'account:privacy.show', signedIn: true },
    { label: 'account:privacy.errorReports' },
  ],
  '/settings/connect-piano': [
    { label: 'common:midi.listen' },
    { label: 'common:midiSettings.timing.label' },
    { label: 'common:midiSettings.input.suspend' },
    { label: 'common:midiSettings.input.controllers' },
    { label: 'common:midiSettings.input.softest' },
    { label: 'common:midi.soundFromApp' },
    { label: 'common:midiSettings.chordWindow.label' },
    { label: 'common:midiSettings.commands.label' },
    { label: 'settings:pages.computerKeys' },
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
    { label: 'settings:help.privacy' },
    { label: 'settings:help.terms' },
    { label: 'settings:aboutPage.credits' },
  ],
  '/settings/account': [
    {
      label: 'settings:accountPage.editProfile',
      to: '/settings/account/profile',
      signedIn: true,
    },
    { label: 'settings:accountPage.email', to: '/settings/account/email', signedIn: true },
    { label: 'settings:accountPage.password', to: '/settings/account/password', signedIn: true },
    { label: 'settings:accountPage.signOut', signedIn: true },
    { label: 'settings:accountPage.delete.confirm', signedIn: true },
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

export interface SettingsReader {
  readonly signedIn: boolean
  readonly touch: boolean
}

export const settingsOpenTo = ({ signedIn, touch }: SettingsReader): readonly SearchedPage[] =>
  searchedOn(touch).map((page) => ({
    ...page,
    settings: page.settings.filter((setting) => signedIn || !setting.signedIn),
  }))

export function findSettings(
  query: string,
  reader: SettingsReader,
  read: (text: SettingText) => string,
): readonly SearchedPage[] {
  return settingsOpenTo(reader).flatMap((page) => {
    const settings = page.settings.filter(({ label, also = [] }) =>
      matchesQuery([label, ...also].map(read), query),
    )
    return settings.length > 0 || matchesQuery([read(page.title)], query)
      ? [{ ...page, settings }]
      : []
  })
}
