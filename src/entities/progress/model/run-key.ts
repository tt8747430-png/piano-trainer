import type { RunKey } from './types'

const SAME_RUN: ReadonlySet<string> = new Set([
  'app',
  'bar',
  'beside',
  'click',
  'growth',
  'keys',
  'layout',
  'panel',
  'piece',
  'rest',
  'restSilent',
  'speedTraining',
  'staves',
  'tempo',
  'through',
  'turns',
])

function hashOf(text: string): string {
  let hash = 0x811c9dc5
  for (const char of text) {
    hash ^= char.codePointAt(0) ?? 0
    hash = Math.imul(hash, 0x01000193) >>> 0
  }
  return hash.toString(36)
}

export function playedKey(pathname: string, search: string): RunKey {
  const run = pathname
    .split('/')
    .filter((part) => part !== '' && part !== 'play')
    .join('-')
    .toLowerCase()
    .replaceAll(/[^a-z0-9-]+/g, '-')
  const music = search
    .replace(/^\?/, '')
    .split('&')
    .filter((param) => param !== '' && !SAME_RUN.has(param.split('=')[0] ?? ''))
    .toSorted()
    .join('&')
  return `play:${run || 'run'}:${hashOf(music)}`
}
