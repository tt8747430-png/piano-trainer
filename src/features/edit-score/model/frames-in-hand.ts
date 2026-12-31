import { create } from 'zustand'
import type { FrameMoved } from '@piano/music/notation'

interface FramesInHand {
  readonly move: FrameMoved | null
  take(move: FrameMoved | null): void
}

export const useFramesInHand = create<FramesInHand>()((set) => ({
  move: null,
  take: (move) => set({ move }),
}))
