import { useTranslation } from 'react-i18next'
import { useSettingsStoreApi } from '@/entities/settings'
import { setPaletteCategory, setSectionFolded } from '@/features/set-preference'
import { useShortcuts } from '@/shared/lib/shortcuts'
import type { PaletteCategory } from '../model/palette-categories'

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
        const section = [
          ...document.querySelectorAll<HTMLElement>(`[data-category="${category}"]`),
        ].find((each) => each.offsetParent !== null)
        section?.scrollIntoView({ block: 'start' })
        section
          ?.querySelector<HTMLElement>('[data-slot=key-grid] button:not([aria-hidden=true])')
          ?.focus({
            preventScroll: true,
          })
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
