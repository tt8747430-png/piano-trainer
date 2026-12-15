export function afterWorthSaying(after: readonly number[], number: number): readonly number[] {
  return after.length === 1 && after[0] === number - 1 ? [] : after
}
