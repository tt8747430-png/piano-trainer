import { lazy, Suspense, useCallback, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useShortcuts } from '@piano/ui/lib'
import { OfferKeyChooserContext } from './key-chooser-context'
import { OpenShortcutsContext } from './open-shortcuts'

const ShortcutsPanel = lazy(() =>
  import('./ShortcutsPanel').then((loaded) => ({ default: loaded.ShortcutsPanel })),
)

export function ShortcutsHelp({ children }: { children: ReactNode }) {
  const { t } = useTranslation('common')
  const [open, setOpen] = useState(false)
  const [wanted, setWanted] = useState(false)
  const [keyChooser, setKeyChooser] = useState<ReactNode>(null)
  const [choosing, setChoosing] = useState(false)
  const show = useCallback(() => {
    setWanted(true)
    setChoosing(false)
    setOpen(true)
  }, [])
  useShortcuts(
    t('shortcuts.app'),
    [{ label: t('shortcuts.show'), combo: { key: '?' }, run: show }],
    { scope: 'app' },
  )
  return (
    <OpenShortcutsContext value={show}>
      <OfferKeyChooserContext value={setKeyChooser}>{children}</OfferKeyChooserContext>
      {wanted ? (
        <Suspense fallback={null}>
          <ShortcutsPanel
            open={open}
            onOpenChange={setOpen}
            keyChooser={keyChooser}
            choosing={choosing}
            onChoosing={setChoosing}
          />
        </Suspense>
      ) : null}
    </OpenShortcutsContext>
  )
}
