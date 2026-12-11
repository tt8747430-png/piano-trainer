import type { Paint } from '@/shared/ui'

const PAINTS = ['sky', 'sand', 'grass', 'lilac', 'yellow'] as const satisfies readonly Paint[]

export function itemPaint(id: string): Paint {
  let hash = 0
  for (const char of id) hash = (hash * 31 + (char.codePointAt(0) ?? 0)) >>> 0
  return PAINTS[hash % PAINTS.length] ?? 'sky'
}
