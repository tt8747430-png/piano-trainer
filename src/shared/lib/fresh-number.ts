import { contentHash } from './content-hash'

const FROM = 1_000_000
const COUNT = 899_000_000

export function freshNumber(): number {
  const [drawn = 0] = crypto.getRandomValues(new Uint32Array(1))
  return FROM + (drawn % COUNT)
}

export const numberFrom = (content: unknown): number =>
  FROM + (parseInt(contentHash(JSON.stringify(content)).slice(0, 8), 16) % COUNT)
