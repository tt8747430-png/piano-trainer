import { useServices } from '@/shared/lib/services'

export function useHearTempo(): (mark: number) => void {
  const { audio } = useServices()
  return (mark) => {
    void audio.unlock()
    const gap = 60 / mark
    audio.play(
      [0, 1, 2, 3].map((beat) => ({ kind: 'click', at: beat * gap, accent: beat === 0 })),
      audio.now() + 0.05,
    )
  }
}
