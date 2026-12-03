import { Outlet, useRouterState } from '@tanstack/react-router'
import { cn } from '@/shared/lib'
import { SearchPaletteProvider } from '@/widgets/search-palette'

/** The full screen's scroll, as the router keeps it. */
export const FULL_SCREEN_SCROLL = 'full-screen'

/**
 * A screen on its own, without the main navigation: the Player, the score editor and the Chord
 * player. It is the viewport's height and width, so a screen can share them out, and scrolls inside
 * when its content is taller: the router keeps that scroll by its id, so Back returns to where it
 * was, and a new screen starts at its top. On a phone on its side its foot keeps a margin off the
 * screen's edge, where the Player's lowest notes would otherwise touch it. With no sidebar beside it,
 * a laptop's gutter is 24, not the 56 beside a sidebar, and its bar stands 14 under the top, as the
 * Player's and the editor's laptop boards draw them. A screen that draws its own edges (`edgeToEdge`:
 * the Chord player's band, rail and docked keys, R77) gets the whole viewport, its safe areas kept,
 * and scrolls its own parts. A screen showing the band on a laptop (the Player's) starts it at the top, edge to
 * edge, and scrolls under it.
 */
export function FullScreenLayout() {
  const edgeToEdge = useRouterState({
    select: (state) => state.matches.some((match) => match.staticData.edgeToEdge === true),
  })
  return (
    <main
      data-scroll-restoration-id={FULL_SCREEN_SCROLL}
      data-full-screen=""
      className={cn(
        'flex h-dvh flex-col',
        edgeToEdge
          ? 'overflow-hidden pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]'
          : 'overflow-y-auto px-gutter-safe pt-safe pb-safe landscape-phone:pb-safe-2 lg:pt-1.5 lg:[--gutter:--spacing(6)]',
        // A laptop screen with the band (the Player's, R74) starts it at the window's top edge to edge; its
        // music keeps the 24 gutter under it.
        !edgeToEdge &&
          'has-[[data-band]]:px-0 has-[[data-band]]:pt-0 has-[[data-band]]:*:[[data-player-screen]]:px-6',
      )}
    >
      {/* Search over a full screen too: the Chord player's rail opens it (R77). */}
      <SearchPaletteProvider>
        <Outlet />
      </SearchPaletteProvider>
    </main>
  )
}
