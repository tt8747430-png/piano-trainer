import { useRouter, type RouterHistory } from '@tanstack/react-router'
import { useLayoutEffect, type ReactNode } from 'react'
import { UpContext } from '@piano/ui/lib'
import { entriesOf, type FindUp } from './up-context'
import { useGoUp } from './use-up'

export function UpProvider({ findUp, children }: { findUp: FindUp; children: ReactNode }) {
  const { history } = useRouter()
  const goUp = useGoUp(findUp)
  useLayoutEffect(() => {
    const entries = entriesOf(history)
    const note = ({ href, state }: RouterHistory['location']) =>
      void entries.set(state.__TSR_index, href)
    note(history.location)
    return history.subscribe(({ location }) => note(location))
  }, [history])
  return <UpContext value={goUp}>{children}</UpContext>
}
