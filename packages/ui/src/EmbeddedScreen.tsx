import type { ReactNode } from 'react'
import { EmbeddedPage } from './lib/embedded-page'
import { NO_BAR, ScreenBarContext } from './screen-bar'

export function EmbeddedScreen({ children }: { children: ReactNode }) {
  return (
    <EmbeddedPage value>
      <ScreenBarContext value={NO_BAR}>{children}</ScreenBarContext>
    </EmbeddedPage>
  )
}
