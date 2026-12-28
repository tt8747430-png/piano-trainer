import parts from 'virtual:kit-options'
import { FOUNDATIONS, isFoundation, type DesignPageId } from './pages'

export function sectionsOf(page: DesignPageId) {
  if (isFoundation(page)) return FOUNDATIONS[page]
  const hasOptions = (parts[page]?.options.length ?? 0) > 0
  return hasOptions
    ? (['examples', 'options', 'related'] as const)
    : (['examples', 'related'] as const)
}
