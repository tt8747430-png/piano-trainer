import { useLocation } from '@tanstack/react-router'
import { useProgress } from '@/entities/progress'
import { isEasyLevel } from './easy-level'

export function useNextLevel<L extends number>(levels: readonly L[], level: L): L | undefined {
  const pathname = useLocation({ select: (location) => location.pathname })
  const easy = useProgress((state) => isEasyLevel(state.history, pathname, level))
  return easy ? levels[levels.indexOf(level) + 1] : undefined
}
