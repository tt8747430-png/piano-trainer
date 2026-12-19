import type { FieldKind } from '@/features/edit-score'
import type { SheetField } from '@/widgets/score-view'

export const fieldOf = (kind: FieldKind): SheetField =>
  kind === 'lyrics' ? { kind, verse: 0 } : { kind }
