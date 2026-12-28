import type { ReactNode } from 'react'
import { ActionBarContext, NO_ACTION_BAR_HOST } from './action-bar-context'
import { EmbeddedPage } from './lib/embedded-page'
import { NO_BAR, ScreenBarContext } from './screen-bar'

export function EmbeddedScreen({ children }: { children: ReactNode }) {
  return (
    <EmbeddedPage value>
      <ScreenBarContext value={NO_BAR}>
        <ActionBarContext value={NO_ACTION_BAR_HOST}>{children}</ActionBarContext>
      </ScreenBarContext>
    </EmbeddedPage>
  )
}
