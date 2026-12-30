export {
  isMethodCode,
  type LeftFigureId,
  type MethodCode,
  type PatternId,
  type RightFigureId,
} from './model/types'
export {
  accompanimentOptions,
  isPatternChoice,
  type Accompaniment,
  type AccompanimentChoice,
  type PatternChoice,
} from './model/accompaniment'
export {
  figureNeed,
  patternNeed,
  playableFigure,
  playablePattern,
  type PatternFit,
} from './model/fit'
export { PATTERN_NAME_MAX } from './model/personal/ids'
export { readSharedPattern, type SharedPattern } from './model/shared-pattern'
export type { BookPattern } from './model/book'
export {
  PATTERN_FEELS,
  PATTERN_TEXTURES,
  patternFacts,
  type PatternFeel,
  type PatternTexture,
} from './model/pattern-facts'
export {
  catalogPatterns,
  catalogPatternSource,
  composePatterns,
  PatternsProvider,
  requirePattern,
  useEditablePatterns,
  usePattern,
  usePatternEditing,
  usePatternMaking,
  usePatterns,
  usePatternsRepository,
  type PatternDraft,
  type Patterns,
} from './model/patterns'
export {
  PATTERNS_STORAGE_KEY,
  PATTERNS_VERSION,
  createPersonalPatternsStore,
  type PersonalPatternsStore,
} from './model/personal/store'
export { bookPatternOf, personalPatternSource } from './model/personal/sources'
export { PatternsStateProvider, usePatternsState, usePatternsStateApi } from './model/context'
export { type AccompanimentPart } from './model/parts'
export { partOfShelf } from './model/shelves'
export {
  defaultPattern,
  isPatternId,
  patternGroups,
  patternShelves,
  patternsIn,
} from './model/groups'
export { figurePattern } from './model/figure-pattern'
export { patternMethods } from './model/method-patterns'
export { parsePattern, patternSchema } from './model/pattern-schema'
export { parseStyle, styleSchema } from './model/style-schema'
export { followsInversion } from './model/plays-chord'
export { selectFavourites, selectHidden, selectIsHidden } from './model/selectors'
export { figureBook, isLeftFigureId, isRightFigureId, type HandFigures } from './model/figure-book'
export { figureSchema, parseFigureRow } from './model/figure-schema'

export {
  styleBook,
  styleVariations,
  variationParts,
  type Style,
  type StyleBook,
} from './model/styles'
export { usePartName } from './ui/use-part-name'
export { useFigureNames } from './ui/use-figure-names'
export { usePatternName } from './ui/use-pattern-name'
export { useShelfName } from './ui/use-shelf-name'
export { PERSONAL_PATTERNS_STEPS } from './model/personal/steps'
