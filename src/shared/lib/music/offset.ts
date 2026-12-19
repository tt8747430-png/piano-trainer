export interface Offset {
  readonly x: number
  readonly y: number
}

export type PartOffsets = Readonly<Partial<Record<string, Offset>>>

export const NO_OFFSET: Offset = { x: 0, y: 0 }

export const isNoOffset = (offset: Offset): boolean => offset.x === 0 && offset.y === 0

export function offsetsWith(
  parts: PartOffsets | undefined,
  part: string,
  offset: Offset | null,
): PartOffsets | undefined {
  const { [part]: _was, ...kept } = parts ?? {}
  const next = offset === null ? kept : { ...kept, [part]: offset }
  return Object.keys(next).length > 0 ? next : undefined
}

export const offsetOfPart = (parts: PartOffsets | undefined, part: string): Offset =>
  parts?.[part] ?? NO_OFFSET
