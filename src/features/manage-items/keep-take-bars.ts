import { keepBars, takeBarCount, type TakeId, type TakesStore } from '@/entities/take'

export function keepTakeBars(store: TakesStore, id: TakeId, first: number, last: number): void {
  store.setState((state) => ({
    takes: state.takes.map((take) =>
      take.id === id && last < takeBarCount(take) ? keepBars(take, first, last) : take,
    ),
  }))
}
