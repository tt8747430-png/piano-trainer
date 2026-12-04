export const PUBLISHED_KINDS = ['song', 'pattern', 'lesson', 'course', 'progression'] as const
export type PublishedKind = (typeof PUBLISHED_KINDS)[number]

export const ITEM_ACTS = [
  'edit',
  'settings',
  'publish',
  'unpublish',
  'delete',
  'shareLink',
  'versions',
] as const
export type ItemAct = (typeof ITEM_ACTS)[number]

export type ActPlace = 'bar' | 'settings' | 'settings-danger' | 'publish-page' | 'publish-foot'

const PLACES: Readonly<Record<ItemAct, ActPlace>> = {
  edit: 'bar',
  settings: 'bar',
  publish: 'settings',
  unpublish: 'publish-foot',
  delete: 'settings-danger',
  shareLink: 'settings',
  versions: 'publish-page',
}

export const actPlace = (_kind: PublishedKind, act: ItemAct): ActPlace => PLACES[act]

export const SETTINGS_ROWS = [
  'publish',
  'shareLink',
  'delete',
] as const satisfies readonly ItemAct[]

export const ASKS_FIRST: ReadonlySet<ItemAct> = new Set(['unpublish', 'delete', 'versions'])

export const PUBLISHERS: Readonly<
  Record<PublishedKind, { readonly learner: 'explore' | null; readonly editor: 'everyone' }>
> = {
  song: { learner: 'explore', editor: 'everyone' },
  pattern: { learner: 'explore', editor: 'everyone' },
  lesson: { learner: null, editor: 'everyone' },
  course: { learner: null, editor: 'everyone' },
  progression: { learner: null, editor: 'everyone' },
}
