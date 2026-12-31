import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { inPopUp, isTyping, takesKey } from './guards'
import { startPageSpace } from './page-space'
import { createShortcutRegistry } from './registry'
import { ShortcutsContext } from './shortcuts-context'

const isMac = () => /Mac|iPhone|iPad/.test(navigator.platform)

export function ShortcutsProvider({
  mac = isMac(),
  children,
}: {
  mac?: boolean
  children: ReactNode
}) {
  const [registry] = useState(createShortcutRegistry)

  useEffect(() => {
    const space = startPageSpace()
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.isComposing) return
      if (isTyping(event.target) || inPopUp(event.target)) return
      const shortcut = registry.find(event, mac)
      if (!shortcut) return
      const presses = event.key === ' ' || event.key === 'Enter'
      if (presses && space.reachedByKeyboard() && takesKey(event.target)) return
      event.preventDefault()
      if (!event.repeat || shortcut.repeat) shortcut.run()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      space.stop()
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [registry, mac])

  const shortcuts = useMemo(() => ({ registry, mac }), [registry, mac])
  return <ShortcutsContext value={shortcuts}>{children}</ShortcutsContext>
}
