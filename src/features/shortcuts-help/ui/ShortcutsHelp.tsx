import { Suspense, useCallback, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { loadedPart, useShortcuts } from '@piano/ui/lib'
import { OfferKeyChooserContext } from './key-chooser-context'
import { OpenShortcutsContext } from './open-shortcuts'

const LoadedPanel = loadedPart(() =>
  import('./ShortcutsPanel').then((module) => module.ShortcutsPanel),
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
          <LoadedPanel
            props={{ open, onOpenChange: setOpen, keyChooser, choosing, onChoosing: setChoosing }}
          />
        </Suspense>
      ) : null}
    </OpenShortcutsContext>
  )
}
