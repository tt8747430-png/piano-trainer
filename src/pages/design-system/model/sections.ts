import parts from 'virtual:kit-options'
import { choicesBeside, FOUNDATIONS, isFoundation, relatedTo, type DesignPageId } from './pages'

export function sectionsOf(page: DesignPageId) {
  if (isFoundation(page)) return FOUNDATIONS[page]
  const choose = choicesBeside(page).length > 0 ? (['choose'] as const) : []
  const options = (parts[page]?.options.length ?? 0) > 0 ? (['options'] as const) : []
  const related = relatedTo(page).length > 0 ? (['related'] as const) : []
  return ['examples', ...choose, ...options, ...related] as const
}
