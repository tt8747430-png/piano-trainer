import { useShortcuts } from '@piano/ui/lib'
import { useTranslation } from 'react-i18next'
import { sectionId } from './section-id'
import { sectionStep } from './section-step'

function goTo(count: number, way: 1 | -1) {
  const page = document.documentElement
  const room = Number.parseFloat(getComputedStyle(page).scrollPaddingTop) || 0
  const sections = Array.from({ length: count }, (_, s) => document.getElementById(sectionId(s)))
  const to = sectionStep(
    sections.map((section) => (section ? section.getBoundingClientRect().top - room : 0)),
    way,
  )
  if (to !== null) sections[to]?.scrollIntoView({ block: 'start' })
  else if (way === -1) page.scrollTo({ top: 0 })
}

export function useSectionKeys(count: number) {
  const { t } = useTranslation('learn')
  useShortcuts(
    t('lessonBar'),
    [
      {
        label: t('shortcuts.sectionBefore'),
        combo: { key: 'ArrowLeft' },
        run: () => goTo(count, -1),
      },
      {
        label: t('shortcuts.sectionAfter'),
        combo: { key: 'ArrowRight' },
        run: () => goTo(count, 1),
      },
    ],
    { enabled: count > 1 },
  )
}
