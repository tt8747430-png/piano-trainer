import { useRouterState, type ParsedLocation } from '@tanstack/react-router'

export function useShownLocation(): ParsedLocation {
  return useRouterState({ select: (state) => state.resolvedLocation ?? state.location })
}
