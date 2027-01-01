const CONTENT_KINDS = [
  'piece',
  'lesson',
  'course',
  'journey',
  'catalog',
  'progression',
  'pattern',
  'exercise',
  'collection',
  'template',
  'style',
  'figure',
  'document',
  'group',
] as const
export type ContentKind = (typeof CONTENT_KINDS)[number]

export const isContentKind = (value: string): value is ContentKind =>
  CONTENT_KINDS.some((kind) => kind === value)

export const contentKey = (kind: ContentKind, id: string): string => `${kind} ${id}`
