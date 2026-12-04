import { useMemo, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { selectSidebar, useSettings } from '@/entities/settings'
import { useFocusMode, useShownLocation } from '@/shared/lib'
import { FloatingHost, RouteShellContext, ScreenBarProvider } from '@/shared/ui'
import { TooltipProvider } from '@/shared/ui/primitives/tooltip'
import { AppNav, PlaceActions } from '@/widgets/app-nav'
import { usePracticeVisits } from '@/widgets/practice-pages'
import { SearchPaletteProvider } from '@/widgets/search-palette'

export function AppShell({ children }: { children: ReactNode }) {
  const { t } = useTranslation('common')
  const sidebar = useSettings(selectSidebar)
  const shown = useFocusMode() ? 'focus' : sidebar
  const screen = useShownLocation().pathname
  const [stateShown, setStateShown] = useState(false)
  const routeShell = useMemo(() => ({ tools: <PlaceActions />, showing: setStateShown }), [])
  usePracticeVisits()
  return (
    <SearchPaletteProvider>
      <ScreenBarProvider>
        <TooltipProvider>
          <a
            href="#content"
            onClick={(event) => {
              event.preventDefault()
              document.getElementById('content')?.focus()
            }}
            className="sr-only z-50 rounded-control bg-card px-4 py-3 font-semibold focus:not-sr-only focus:fixed focus:top-[calc(env(safe-area-inset-top)+0.5rem)] focus:left-4"
          >
            {t('skipToContent')}
          </a>
          <AppNav keep={stateShown} />
          <main
            id="content"
            tabIndex={-1}
            data-sidebar={shown}
            className="group/main pt-safe pr-floating pb-foot-6 pl-(--gutter) outline-none print:p-0 landscape-phone:pb-foot-4 landscape-phone:pl-safe-left lg:pb-foot-12 lg:pl-sidebar lg:data-[sidebar=collapsed]:pl-sidebar-collapsed lg:data-[sidebar=focus]:pl-focus"
          >
            <RouteShellContext value={routeShell}>
              <FloatingHost screen={screen}>{children}</FloatingHost>
            </RouteShellContext>
          </main>
        </TooltipProvider>
      </ScreenBarProvider>
    </SearchPaletteProvider>
  )
}
