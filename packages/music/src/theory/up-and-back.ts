export const upAndBack = <T>(up: readonly T[]): T[] => [...up, ...up.toReversed().slice(1)]
