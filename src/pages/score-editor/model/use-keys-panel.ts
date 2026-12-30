import { useRouter, useSearch } from '@tanstack/react-router'
import { useStore } from 'zustand'
import { selectKeyboard, useSettings } from '@/entities/settings'
import { selectPropertiesPlace } from '@/entities/views'
import { useEditorKeys, type EditSearch } from '@/features/edit-score'
import { useFoldKeys } from '@/features/playback'
import { useSetSearch } from '@/shared/lib'
import { LAPTOP, useMediaQuery } from '@piano/ui/lib'
import { takenByProperties } from './shared-places'

export function useKeysPanel() {
  const laptop = useMediaQuery(LAPTOP)
  const { folded, fold } = useFoldKeys()
  const { properties }: Partial<EditSearch> = useSearch({ strict: false })
  const setSearch = useSetSearch<EditSearch>()
  const { views } = useRouter().options.context
  const place = useStore(views, selectPropertiesPlace)
  const { letters } = useEditorKeys()
  const { typing } = useSettings(selectKeyboard)
  const taken =
    takenByProperties({
      open: laptop && properties === true,
      place,
      playsByKeys: letters === 'piano' && typing && !folded,
    }) === 'keys'
  return {
    shown: !folded && !taken,
    show: (on: boolean) => {
      if (on && taken) setSearch({ properties: undefined })
      if (folded === on) fold(!on)
    },
    folded,
    fold,
  }
}
