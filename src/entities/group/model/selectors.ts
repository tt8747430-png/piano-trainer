import { contentOfKind, perContentRevision } from '@/shared/api/content'
import type { LocalText } from '@/shared/i18n/local-text'
import { inContentOrder } from '@/shared/lib'
import { groupRowId, parseGroup, type GroupList, type GroupRow } from './group-schema'

export interface Group {
  readonly key: string
  readonly name: LocalText
  readonly shelf?: string
}

const groupOf = ({ id, of, name, shelf }: GroupRow): Group => ({
  key: id.slice(of.length + 1),
  name,
  ...(shelf === undefined ? {} : { shelf }),
})

const lists = perContentRevision(() => {
  const rows = inContentOrder(contentOfKind('group', parseGroup))
  const byList = new Map<GroupList, Group[]>()
  for (const row of rows) byList.set(row.of, [...(byList.get(row.of) ?? []), groupOf(row)])
  return { byList, ids: new Set(rows.map((row) => row.id)) }
})

export const groupsOf = (of: GroupList): readonly Group[] => lists().byList.get(of) ?? []

export const groupKeys = (of: GroupList): readonly string[] => groupsOf(of).map(({ key }) => key)

export const isGroupIn = (of: GroupList, key: unknown): key is string =>
  typeof key === 'string' && lists().ids.has(groupRowId(of, key))

export const groupName = (of: GroupList, key: string): LocalText | undefined =>
  groupsOf(of).find((group) => group.key === key)?.name
