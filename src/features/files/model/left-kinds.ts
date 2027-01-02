import { LEFT_OUT } from '@/shared/lib/musicxml'

export const LEFT_KINDS = [...LEFT_OUT, 'tempo'] as const
export type LeftKind = (typeof LEFT_KINDS)[number]
export type LeftCounts = Readonly<Partial<Record<LeftKind, number>>>
