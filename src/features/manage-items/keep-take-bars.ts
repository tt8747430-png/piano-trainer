import { keepBars, takeBarCount, type TakeId, type TakesStore } from '@/entities/take'

export function keepTakeBars(
  store: TakesStore,
  id: TakeId,
  first: number,
  last: number,
): () => void {
  const whole = store.getState().takes.find((take) => take.id === id)
  store.setState((state) => ({
    takes: state.takes.map((take) =>
      take.id === id && last < takeBarCount(take) ? keepBars(take, first, last) : take,
    ),
  }))
  return () => {
    if (!whole) return
    const { name: _before, ...played } = whole
    store.setState((state) => ({
      takes: state.takes.map((take) =>
        take.id === id ? { ...played, ...(take.name ? { name: take.name } : {}) } : take,
      ),
    }))
  }
}
