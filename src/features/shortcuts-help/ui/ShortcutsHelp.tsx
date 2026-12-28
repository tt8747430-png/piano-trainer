import { lazy, Suspense, useCallback, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useShortcuts } from '@piano/ui/lib'
import { OpenShortcutsContext } from './open-shortcuts'

const ShortcutsPanel = lazy(() =>
  import('./ShortcutsPanel').then((loaded) => ({ default: loaded.ShortcutsPanel })),
)

export function ShortcutsHelp({ children }: { children: ReactNode }) {
  const { t } = useTranslation('common')
  const [open, setOpen] = useState(false)
  const [wanted, setWanted] = useState(false)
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
          <ShortcutsPanel open={open} onOpenChange={setOpen} />
        </Suspense>
      ) : null}
    </OpenShortcutsContext>
  )
}
