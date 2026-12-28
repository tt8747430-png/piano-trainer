import { useFocusMode } from '@piano/ui/lib'
import { useMemo, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { selectSidebar, useSettings } from '@/entities/settings'
import { PageToolbarHost, RouteShellContext, ScreenBarProvider } from '@piano/ui'
import { TooltipProvider } from '@piano/ui/primitives/tooltip'
import { AppNav, PhoneSearchButton } from '@/widgets/app-nav'
import { usePracticeVisits } from '@/widgets/collection'
import { SearchPaletteProvider } from '@/widgets/search-palette'
import { CONTENT_ID } from './content-id'

export function AppShell({ children }: { children: ReactNode }) {
  const { t } = useTranslation('common')
  const sidebar = useSettings(selectSidebar)
  const shown = useFocusMode() ? 'focus' : sidebar
  const [stateShown, setStateShown] = useState(false)
  const routeShell = useMemo(() => ({ tools: <PhoneSearchButton />, showing: setStateShown }), [])
  usePracticeVisits()
  return (
    <SearchPaletteProvider>
      <ScreenBarProvider>
        <TooltipProvider>
          <a
            href={`#${CONTENT_ID}`}
            onClick={(event) => {
              event.preventDefault()
              document.getElementById(CONTENT_ID)?.focus()
            }}
            className="sr-only z-toast rounded-control bg-card px-4 py-3 font-semibold focus:not-sr-only focus:fixed focus:top-[calc(env(safe-area-inset-top)+0.5rem)] focus:left-4"
          >
            {t('skipToContent')}
          </a>
          <AppNav keep={stateShown} />
          <main
            id={CONTENT_ID}
            tabIndex={-1}
            data-sidebar={shown}
            className="group/main pt-safe pr-page-toolbar pb-foot-6 pl-(--gutter) outline-none print:p-0 landscape-phone:pb-foot-4 landscape-phone:pl-safe-left lg:pb-foot-12 lg:pl-sidebar lg:data-[sidebar=collapsed]:pl-sidebar-collapsed lg:data-[sidebar=focus]:pl-focus"
          >
            <RouteShellContext value={routeShell}>
              <PageToolbarHost>{children}</PageToolbarHost>
            </RouteShellContext>
          </main>
        </TooltipProvider>
      </ScreenBarProvider>
    </SearchPaletteProvider>
  )
}
