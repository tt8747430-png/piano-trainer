import { useTranslation } from 'react-i18next'
import { layoutRefs, type LaidOut, type LayoutRef } from '../model/song-layouts'
import { usePlayerNames } from './use-staff-names'

export function useLayoutNames(music: LaidOut): (ref: LayoutRef) => string {
  const { t } = useTranslation('editor')
  const names = usePlayerNames(music)
  return (ref) =>
    ref === 'score'
      ? t('layout.layouts.score')
      : ref.startsWith('part:')
        ? (names.get(ref.slice('part:'.length)) ?? ref)
        : (music.layouts?.custom?.find((each) => `custom:${each.id}` === ref)?.name ?? ref)
}

export function useLayoutGroups(music: LaidOut, without?: LayoutRef, empty = false) {
  const { t } = useTranslation('editor')
  const nameOf = useLayoutNames(music)
  const refs = layoutRefs(music, empty).filter((ref) => ref !== without)
  const option = (ref: LayoutRef) => ({ value: ref, label: nameOf(ref) })
  return [
    {
      label: t('layout.layouts.scores'),
      options: refs.filter((ref) => ref === 'score').map(option),
    },
    {
      label: t('layout.layouts.parts'),
      options: refs.filter((ref) => ref.startsWith('part:')).map(option),
    },
    {
      label: t('layout.layouts.custom'),
      options: refs.filter((ref) => ref.startsWith('custom:')).map(option),
    },
  ].filter((group) => group.options.length > 0)
}
