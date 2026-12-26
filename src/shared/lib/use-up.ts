import { useRouter } from '@tanstack/react-router'
import { useContext } from 'react'
import { OPEN_PLAINLY } from './open-plainly'
import { forgetScreens, screenBefore, UpContext } from './up-context'

export function useUp(): () => void {
  const router = useRouter()
  const findUp = useContext(UpContext)
  return () =>
    void (async () => {
      const parent = await findUp()
      if (!parent) return
      const { history } = router
      const before = screenBefore(history)
      if (before !== null) return history.go(before - history.location.state.__TSR_index)
      await router.navigate({ ...parent, state: OPEN_PLAINLY, replace: true })
    })()
}

export function useForgetScreens(): (...prefixes: readonly string[]) => void {
  const { history } = useRouter()
  return (...prefixes) => forgetScreens(history, ...prefixes)
}
