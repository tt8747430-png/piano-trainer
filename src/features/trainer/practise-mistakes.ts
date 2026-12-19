import type { RunKey } from '@/entities/progress'

let asked: RunKey | null = null

export const askMistakes = (key: RunKey): void => {
  asked = key
}

export const mistakesAsked = (key: RunKey): boolean => asked === key

export const forgetMistakesAsk = (): void => {
  asked = null
}
