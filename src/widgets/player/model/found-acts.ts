import { History } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { MenuAction, SearchedItem } from '@piano/ui'
import type { PlayerBarChoice } from './player-bar'
import type { SongAct, SongMenuHistory, SongMenuPlace } from '../ui/SongMenu'

const found = (id: string, icon: SongAct['icon'], act: MenuAction): SearchedItem => ({
  id,
  label: act.label,
  icon,
  reason: act.unavailable,
  run: act.onSelect,
})

export const foundActs = (acts: readonly SongAct[]): readonly SearchedItem[] =>
  acts
    .filter((act) => !act.hidden)
    .flatMap((act) =>
      'items' in act
        ? act.items
            .filter((item) => !item.hidden)
            .map((item) => ({
              ...found(`song/${act.key}/${item.key}`, act.icon, item),
              detail: act.label,
              alsoCalled: `${act.label} ${item.label}`,
            }))
        : [found(`song/${act.key}`, act.icon, act)],
    )

export const foundChoices = (choices: readonly PlayerBarChoice[]): readonly SearchedItem[] =>
  choices.flatMap((choice) =>
    choice.options
      .filter((option) => !option.chosen)
      .map((option) => ({
        id: `choice/${choice.key}/${option.value}`,
        label: option.label,
        icon: choice.icon,
        detail: choice.label,
        alsoCalled: `${choice.label} ${option.label}`,
        run: option.pick,
      })),
  )

export const foundPlaces = (
  places: readonly SongMenuPlace[],
  onPlace: (place: string) => void,
): readonly SearchedItem[] =>
  places.map(({ key, icon, label, onSelect }) => ({
    id: `place/${key}`,
    label,
    icon,
    run: onSelect ?? (() => onPlace(key)),
  }))

export function useFoundActs(
  acts: readonly SongAct[],
  history: SongMenuHistory | null,
): readonly SearchedItem[] {
  const { t } = useTranslation('player')
  return [
    ...foundActs(acts),
    ...(history
      ? [
          {
            id: 'song/history',
            label: t('history.title'),
            icon: History,
            run: () => history.open(),
          },
        ]
      : []),
  ]
}
