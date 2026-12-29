import type { LogEntry } from '@/shared/api/admin'

const ID = /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i

export function targetSaid(
  { target, name, memberId }: Pick<LogEntry, 'target' | 'name' | 'memberId'>,
  names: ReadonlyMap<string, string>,
  gone: string,
): string {
  const said = (id: string) => names.get(id) ?? (ID.test(id) ? gone : id)
  const what = names.get(target) ?? name ?? said(target)
  return memberId ? `${said(memberId)} · ${what}` : what
}
