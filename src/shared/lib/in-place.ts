import type { HistoryState } from '@tanstack/react-router'

const withoutOpening = ({ plain: _plain, starts: _starts, ...kept }: HistoryState) => kept

export const IN_PLACE = { replace: true, resetScroll: false, state: withoutOpening } as const
