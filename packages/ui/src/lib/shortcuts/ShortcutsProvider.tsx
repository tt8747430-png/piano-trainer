import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { inPopUp, isTyping, takesKey } from './guards'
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
    let focusByKeyboard = false
    const onPointerDown = () => {
      focusByKeyboard = false
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Tab') focusByKeyboard = true
      if (event.defaultPrevented || event.isComposing) return
      if (isTyping(event.target) || inPopUp(event.target)) return
      const shortcut = registry.find(event, mac)
      if (!shortcut) return
      const presses = event.key === ' ' || event.key === 'Enter'
      if (presses && focusByKeyboard && takesKey(event.target)) return
      event.preventDefault()
      if (!event.repeat || shortcut.repeat) shortcut.run()
    }
    window.addEventListener('pointerdown', onPointerDown, true)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('pointerdown', onPointerDown, true)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [registry, mac])

  const shortcuts = useMemo(() => ({ registry, mac }), [registry, mac])
  return <ShortcutsContext value={shortcuts}>{children}</ShortcutsContext>
}
