import type { FlowId, LayoutRef } from '@/entities/piece'
export const EDITOR_PANELS = [
  'versions',
  'view',
  'notation',
  'instruments',
  'layout',
  'audio',
  'none',
] as const
export type EditorPanel = (typeof EDITOR_PANELS)[number]

export interface EditSearch {
  readonly takes: boolean
  readonly record: boolean
  readonly bar?: number
  readonly flow?: FlowId
  readonly credits?: boolean
  readonly staves?: string
  readonly panel?: Exclude<EditorPanel, 'none'>
  readonly properties?: true
  readonly layout?: LayoutRef
  readonly beside?: LayoutRef
  readonly ver?: string
}

export interface ExampleSearch extends Pick<EditSearch, 'panel' | 'properties'> {
  readonly n: number
  readonly course?: string
}
