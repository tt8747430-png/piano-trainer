import { useEffect } from 'react'
import { useServices } from '@/shared/lib/services'
import { inPopUp, takesKey } from '@/shared/lib/shortcuts'

export function useSpacePedal({ enabled }: { enabled: boolean }): void {
  const { audio } = useServices()
  useEffect(() => {
    if (!enabled) return
    let holding = false
    const lift = () => {
      if (!holding) return
      holding = false
      audio.pedal('sustain', false)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.code !== 'Space') return
      if (holding) {
        event.preventDefault()
        return
      }
      if (event.repeat || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return
      if (takesKey(event.target) || inPopUp(event.target)) return
      event.preventDefault()
      holding = true
      audio.pedal('sustain', true)
    }
    const onKeyUp = (event: KeyboardEvent) => {
      if (event.code === 'Space') lift()
    }
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('blur', lift)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('blur', lift)
      lift()
    }
  }, [enabled, audio])
}
