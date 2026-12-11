import type { LucideIcon } from 'lucide-react'
import type { TransportKeys } from '@/shared/ui'

export type Metronome = 'countIn' | 'on' | 'off'
export const NEXT_METRONOME: Readonly<Record<Metronome, Metronome>> = {
  countIn: 'on',
  on: 'off',
  off: 'countIn',
}

export interface BandPlayback {
  readonly playing: boolean
  onStart(): void
  onPlay(): void
  readonly speed: number
  onSpeed(speed: number): void
  readonly click: boolean
  onClick(on: boolean): void
  readonly loop: boolean
  readonly loopLabel: string
  onLoop(): void
  readonly keys?: TransportKeys
}

export interface BandOption {
  readonly value: string
  readonly label: string
  readonly chosen: boolean
  pick(): void
}

export interface BandChoice {
  readonly key: string
  readonly icon: LucideIcon
  readonly label: string
  readonly options: readonly BandOption[]
}

export const chosenOf = (choice: BandChoice) => choice.options.find((option) => option.chosen)

export const pickOf = (choice: BandChoice) => (value: string) =>
  choice.options.find((option) => option.value === value)?.pick()
