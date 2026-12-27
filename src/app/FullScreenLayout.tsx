import { Outlet, useRouterState } from '@tanstack/react-router'
import { cn } from '@piano/ui/lib'
import { SearchPaletteProvider } from '@/widgets/search-palette'
import { CONTENT_ID } from './content-id'
import { FULL_SCREEN_SCROLL_MARK } from './full-screen-scroll'

export function FullScreenLayout() {
  const edgeToEdge = useRouterState({
    select: (state) => state.matches.some((match) => match.staticData.edgeToEdge === true),
  })
  return (
    <main
      id={CONTENT_ID}
      {...FULL_SCREEN_SCROLL_MARK}
      data-full-screen=""
      className={cn(
        'flex h-dvh flex-col',
        edgeToEdge
          ? 'overflow-hidden pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]'
          : 'overflow-y-auto px-gutter-safe pt-safe pb-safe landscape-phone:pb-safe-2 lg:pt-1.5 lg:[--gutter:--spacing(6)]',
        !edgeToEdge &&
          'has-[[data-band]]:overflow-hidden has-[[data-band]]:px-0 has-[[data-band]]:pt-0 has-[[data-band]]:[--gutter:0px]',
      )}
    >
      <SearchPaletteProvider>
        <Outlet />
      </SearchPaletteProvider>
    </main>
  )
}
