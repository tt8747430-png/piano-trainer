export function longestLine(lengths: readonly number[]): {
  longest: number
  shareOf: (length: number) => number
} {
  const longest = Math.max(1, ...lengths)
  return { longest, shareOf: (length) => length / longest }
}
