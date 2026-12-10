import { lazy, Suspense, useCallback, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { LAPTOP, useMediaQuery } from '@/shared/lib'
import { useShortcuts } from '@/shared/lib/shortcuts'
import { OpenShortcutsContext } from './open-shortcuts'

const ShortcutsPanel = lazy(() =>
  import('./ShortcutsPanel').then((loaded) => ({ default: loaded.ShortcutsPanel })),
)

export function ShortcutsHelp({ children }: { children: ReactNode }) {
  const { t } = useTranslation('common')
  const [open, setOpen] = useState(false)
  const [wanted, setWanted] = useState(false)
  const laptop = useMediaQuery(LAPTOP)
  const show = useCallback(() => {
    setWanted(true)
    setOpen(true)
  }, [])
  useShortcuts(
    t('shortcuts.app'),
    [{ label: t('shortcuts.show'), combo: { key: '?' }, run: show }],
    { scope: 'app' },
  )
  return (
    <OpenShortcutsContext value={show}>
      {children}
      {wanted ? (
        <Suspense fallback={null}>
          <ShortcutsPanel laptop={laptop} open={open} onOpenChange={setOpen} />
        </Suspense>
      ) : null}
    </OpenShortcutsContext>
  )
}
