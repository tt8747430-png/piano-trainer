export function freeName(taken: readonly string[], nameAt: (n: number) => string): string {
  let n = 1
  while (taken.includes(nameAt(n))) n += 1
  return nameAt(n)
}
