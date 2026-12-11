export type Ticker = (onTick: () => void) => () => void

export const pageTicker =
  (ms: number): Ticker =>
  (onTick) => {
    const timer = setInterval(onTick, ms)
    return () => clearInterval(timer)
  }

export const workerTicker =
  (ms: number): Ticker =>
  (onTick) => {
    const url = URL.createObjectURL(
      new Blob([`setInterval(() => postMessage(0), ${ms})`], { type: 'text/javascript' }),
    )
    const worker = new Worker(url)
    worker.onmessage = () => onTick()
    return () => {
      worker.terminate()
      URL.revokeObjectURL(url)
    }
  }

export const steadyTicker = (ms: number): Ticker =>
  typeof Worker === 'function' ? workerTicker(ms) : pageTicker(ms)
