import { useRouter } from '@tanstack/react-router'
import { useCallback } from 'react'
import { OPEN_PLAINLY } from './open-plainly'
import { forgetScreens, screenBefore, type FindUp } from './up-context'

export function useGoUp(findUp: FindUp): () => void {
  const router = useRouter()
  return useCallback(
    () =>
      void (async () => {
        const parent = await findUp()
        if (!parent) return
        const { history } = router
        const before = screenBefore(history)
        if (before !== null) return history.go(before - history.location.state.__TSR_index)
        await router.navigate({ ...parent, state: OPEN_PLAINLY, replace: true })
      })(),
    [router, findUp],
  )
}

export function useForgetScreens(): (...prefixes: readonly string[]) => void {
  const { history } = useRouter()
  return (...prefixes) => forgetScreens(history, ...prefixes)
}
