import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { inPopUp, isTyping, takesArrows, takesKey } from './guards'
import { ARROWS, startPageKeys } from './page-keys'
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
    const keys = startPageKeys()
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.isComposing) return
      if (isTyping(event.target) || inPopUp(event.target)) return
      if (ARROWS.has(event.key) && takesArrows(event.target)) return
      const shortcut = registry.find(event, mac)
      if (!shortcut) return
      const presses = event.key === ' ' || event.key === 'Enter'
      if (presses && keys.reachedByKeyboard() && takesKey(event.target)) return
      event.preventDefault()
      if (!event.repeat || shortcut.repeat) shortcut.run()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      keys.stop()
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [registry, mac])

  const shortcuts = useMemo(() => ({ registry, mac }), [registry, mac])
  return <ShortcutsContext value={shortcuts}>{children}</ShortcutsContext>
}
