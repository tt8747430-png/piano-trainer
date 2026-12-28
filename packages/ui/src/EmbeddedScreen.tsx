import type { ReactNode } from 'react'
import { PageToolbarContext, NO_PAGE_TOOLBAR_HOST } from './page-toolbar-context'
import { EmbeddedPage } from './lib/embedded-page'
import { NO_BAR, ScreenBarContext } from './screen-bar'

export function EmbeddedScreen({ children }: { children: ReactNode }) {
  return (
    <EmbeddedPage value>
      <ScreenBarContext value={NO_BAR}>
        <PageToolbarContext value={NO_PAGE_TOOLBAR_HOST}>{children}</PageToolbarContext>
      </ScreenBarContext>
    </EmbeddedPage>
  )
}
