import type { FieldKind, SheetField } from '@/features/edit-score'

export const fieldOf = (kind: FieldKind): SheetField =>
  kind === 'lyrics' ? { kind, verse: 0 } : { kind }
