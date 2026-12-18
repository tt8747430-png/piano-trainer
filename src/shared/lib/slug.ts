const PERSONAL_SHAPE = /^(lesson|course|song|pattern|progression)-\d+$/

const isIn =
  (set: ReadonlySet<string>) =>
  (id: string): boolean =>
    set.has(id)

export type Taken = Iterable<string> | ((id: string) => boolean)

export function slug(name: string, taken: Taken = [], fallback = 'untitled'): string {
  const base =
    name
      .normalize('NFKD')
      .replace(/(\p{Script=Latin})\p{M}+/gu, '$1')
      .normalize('NFC')
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, '-')
      .replace(/^-+|-+$/g, '') || fallback
  const used = typeof taken === 'function' ? taken : isIn(new Set(taken))
  const free = (id: string) => !PERSONAL_SHAPE.test(id) && !used(id)
  if (free(base)) return base
  const numbered = PERSONAL_SHAPE.test(`${base}-2`) ? `${base}-no` : base
  let n = 2
  while (!free(`${numbered}-${n}`)) n += 1
  return `${numbered}-${n}`
}
