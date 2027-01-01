import { useRouter } from '@tanstack/react-router'
import { useCallback } from 'react'
import { OPEN_PLAINLY } from './open-plainly'
import { forgetScreens, screenBefore, type FindUp, type Up } from './up-context'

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

export function useLeaveDeleted(): (deleted: readonly string[], parent: Up) => Promise<void> {
  const router = useRouter()
  return async (deleted, parent) => {
    const { history } = router
    forgetScreens(history, ...deleted)
    const before = screenBefore(history)
    if (before === null) return router.navigate({ ...parent, replace: true })
    await new Promise<void>((shown) => {
      const stop = router.subscribe('onResolved', () => {
        stop()
        shown()
      })
      history.go(before - history.location.state.__TSR_index)
    })
  }
}
