import { rootRouteId, useRouterState } from '@tanstack/react-router'

export function useShownLocation(): { pathname: string; search: object } {
  return useRouterState({
    select: ({ matches, location }) => {
      const page = matches.at(-1)
      return page && page.routeId !== rootRouteId ? page : location
    },
  })
}
