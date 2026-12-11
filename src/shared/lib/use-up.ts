import { useRouter } from '@tanstack/react-router'
import { useContext } from 'react'
import { OPEN_PLAINLY } from './open-plainly'
import { entriesOf, forgetScreens, UpContext } from './up-context'

export function useUp(): () => void {
  const router = useRouter()
  const findUp = useContext(UpContext)
  return () =>
    void (async () => {
      const parent = await findUp()
      if (!parent) return
      const { history } = router
      const entries = entriesOf(history)
      const here = history.location.state.__TSR_index
      for (let index = here - 1; index >= 0; index -= 1) {
        const path = entries.get(index)
        if (path === undefined) break
        if (path !== null) return history.go(index - here)
      }
      await router.navigate({ ...parent, state: OPEN_PLAINLY, replace: true })
    })()
}

export function useForgetScreens(): (...prefixes: readonly string[]) => void {
  const { history } = useRouter()
  return (...prefixes) => forgetScreens(history, ...prefixes)
}
