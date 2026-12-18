import { contentOfKind, perContentRevision } from '@/shared/api/content'
import type { LocalText } from '@/shared/i18n/local-text'
import { inContentOrder } from '@/shared/lib'
import { groupRowId, parseGroup, type GroupList, type GroupRow } from './group-schema'

export type Group = Omit<GroupRow, 'id' | 'of' | 'order'> & { readonly key: string }

const groupOf = ({ id, of, order: _order, ...rest }: GroupRow): Group => ({
  key: id.slice(of.length + 1),
  ...rest,
})

const lists = perContentRevision(() => {
  const rows = inContentOrder(contentOfKind('group', parseGroup))
  const byList = new Map<GroupList, Group[]>()
  for (const row of rows) byList.set(row.of, [...(byList.get(row.of) ?? []), groupOf(row)])
  return { byList, ids: new Set(rows.map((row) => row.id)) }
})

export const groupsOf = (of: GroupList): readonly Group[] => lists().byList.get(of) ?? []

export const isGroupIn = (of: GroupList, key: unknown): key is string =>
  typeof key === 'string' && lists().ids.has(groupRowId(of, key))

export function groupName(of: GroupList, key: string): LocalText {
  const group = groupsOf(of).find((each) => each.key === key)
  if (!group) throw new Error(`No ${of} group "${key}"`)
  return group.name
}
