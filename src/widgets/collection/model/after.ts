export function afterWorthSaying(after: readonly number[], before: number): readonly number[] {
  return after.length === 1 && after[0] === before ? [] : after
}
