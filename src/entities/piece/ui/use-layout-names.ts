import { useTranslation } from 'react-i18next'
import {
  layoutRefs,
  staffOfRef,
  viewRefs,
  type LaidOut,
  type LayoutRef,
} from '../model/song-layouts'
import type { VoicesShown } from '../model/piece-layout'
import { sungName } from '../model/choir-staves'
import { playersOf } from '../model/players'
import { playerStaves } from '../model/types'
import { useLocale } from '@/shared/i18n'
import { isSingleStaff } from '@/shared/lib/notation'
import { staffNamesOf, usePlayerNames } from './use-staff-names'

export function useLayoutNames(music: LaidOut): (ref: LayoutRef) => string {
  const { t } = useTranslation(['editor', 'common'])
  const locale = useLocale()
  const names = usePlayerNames(music)
  return (ref) => {
    if (ref === 'score' || ref === 'closed' || ref === 'open') return t(`layout.layouts.${ref}`)
    const alone = staffOfRef(ref)
    if (alone) {
      const { staff, voice } = alone
      const holder = playersOf(music).find((player) => playerStaves(player).includes(staff))
      const name = isSingleStaff(staff)
        ? (names.get(holder?.id ?? '') ?? ref)
        : t(staff === 'treble' ? 'common:hands.rh' : 'common:hands.lh')
      if (voice === undefined) return name
      const own = sungName(name, [voice])
      return own === name || own === undefined
        ? t('layout.layouts.voice', { staff: name, n: voice })
        : own
    }
    if (ref.startsWith('part:')) return names.get(ref.slice('part:'.length)) ?? ref
    const name = music.layouts?.custom?.find((each) => `custom:${each.id}` === ref)?.name
    return name === undefined ? ref : (staffNamesOf([{ name }], locale)[0] ?? ref)
  }
}

export const useLayoutGroups = (music: LaidOut) => useGroups(music, layoutRefs(music, true))

export const useViewGroups = (music: LaidOut, voices?: VoicesShown, without?: LayoutRef) =>
  useGroups(
    music,
    viewRefs(music, voices).filter((ref) => ref !== without),
  )

const isScore = (ref: LayoutRef) => ref === 'score' || ref === 'closed' || ref === 'open'

function useGroups(music: LaidOut, refs: readonly LayoutRef[]) {
  const { t } = useTranslation('editor')
  const nameOf = useLayoutNames(music)
  const option = (ref: LayoutRef) => ({ value: ref, label: nameOf(ref) })
  return [
    {
      label: t('layout.layouts.scores'),
      options: refs.filter(isScore).map(option),
    },
    {
      label: t('layout.layouts.parts'),
      options: refs.filter((ref) => /^(part|staff):/.test(ref)).map(option),
    },
    {
      label: t('layout.layouts.custom'),
      options: refs.filter((ref) => ref.startsWith('custom:')).map(option),
    },
  ].filter((group) => group.options.length > 0)
}
