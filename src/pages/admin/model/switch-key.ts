const KEY = /^[a-z][a-z0-9-]{1,40}$/

export const keyFor = (words: string): string =>
  words
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 41)

export type KeyProblem = 'empty' | 'invalid' | 'taken'

export function keyProblem(key: string, taken: readonly string[]): KeyProblem | null {
  if (key === '') return 'empty'
  if (!KEY.test(key)) return 'invalid'
  return taken.includes(key) ? 'taken' : null
}
