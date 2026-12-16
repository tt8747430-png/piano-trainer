import { useTranslation } from 'react-i18next'
import { useSettingsStoreApi } from '@/entities/settings'
import { setPaletteCategory, setSectionFolded } from '@/features/preferences'
import { useShortcuts } from '@/shared/lib/shortcuts'
import type { PaletteCategory } from '../model/palette-categories'
import { elementIn, elementsIn, SLOT_HOOK } from '@/shared/lib'
import { CATEGORY_HOOK } from '../model/dom-hooks'

const SECTION_KEYS: readonly PaletteCategory[] = [
  'notes',
  'pitch',
  'articulations',
  'ornaments',
  'dynamics',
  'measures',
  'clef',
  'key',
  'time',
]

export function useSectionKeys(show: (category: PaletteCategory) => void): void {
  const { t } = useTranslation('editor')
  const settings = useSettingsStoreApi()
  const open = (category: PaletteCategory) => {
    setSectionFolded(settings, `palette.${category}`, false)
    setPaletteCategory(settings, category)
    show(category)
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        const section = elementsIn(document, CATEGORY_HOOK.is(category), HTMLElement).find(
          (each) => each.offsetParent !== null,
        )
        section?.scrollIntoView({ block: 'start' })
        elementIn(
          section,
          `${SLOT_HOOK.is('key-grid')} button:not([aria-hidden=true])`,
          HTMLElement,
        )?.focus({ preventScroll: true })
      }),
    )
  }
  useShortcuts(
    t('palette.sections'),
    SECTION_KEYS.map((category, at) => ({
      label: t('palette.showSection', { name: t(`palette.category.${category}`) }),
      combo: { code: `Digit${at + 1}`, mod: true, alt: true },
      run: () => open(category),
    })),
  )
}
