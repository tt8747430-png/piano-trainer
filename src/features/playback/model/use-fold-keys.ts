import { selectKeyboard, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { setKeyboard } from '../set-keyboard'
import { LANDSCAPE_PHONE, useMediaQuery } from '@piano/ui/lib'
import { morph } from '@/shared/lib'

export type KeysScreen = 'reading' | 'playing'

export function useFoldKeys(screen: KeysScreen = 'reading'): {
  folded: boolean
  fold: (on: boolean) => void
} {
  const store = useSettingsStoreApi()
  const { folded, foldedLandscape } = useSettings(selectKeyboard)
  const onSide = useMediaQuery(LANDSCAPE_PHONE) && screen === 'reading'
  return {
    folded: onSide ? foldedLandscape : folded,
    fold: (on) =>
      morph(
        () => setKeyboard(store, onSide ? { foldedLandscape: on } : { folded: on }),
        `keys-${on ? 'fold' : 'unfold'}`,
      ),
  }
}
