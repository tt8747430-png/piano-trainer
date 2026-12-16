import type { AppPath } from '@/shared/lib'

const CODE = /^[\w-]{4,64}$/
const JOIN: AppPath = '/songs/groups/join'

export function inviteCodeOf(pasted: string): string | null {
  const text = pasted.trim()
  if (CODE.test(text)) return text
  const query = text.includes('?') ? text.slice(text.indexOf('?') + 1) : ''
  const code = new URLSearchParams(query.split('#')[0]).get('code')?.trim() ?? ''
  return text.includes(JOIN) && CODE.test(code) ? code : null
}
