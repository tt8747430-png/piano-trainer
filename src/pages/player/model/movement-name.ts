import type { FlowCast, FlowId } from '@/entities/piece'

export const movementName = (
  casts: readonly FlowCast[],
  id: FlowId,
  untitled: (n: number) => string,
): string => {
  const at = casts.findIndex((cast) => cast.id === id)
  return casts[at]?.title ?? untitled(at + 1)
}
