import type { TransportKeys } from '@piano/ui/music'
import type { LucideIcon } from 'lucide-react'

export interface BandPlayback {
  readonly playing: boolean
  readonly resumes: boolean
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

export const playWord = ({ playing, resumes }: Pick<BandPlayback, 'playing' | 'resumes'>) =>
  playing ? (resumes ? 'band.pause' : 'stop') : 'band.play'

interface BandOption {
  readonly value: string
  readonly label: string
  readonly chosen: boolean
  pick(): void
}

export interface BandChoice {
  readonly key: string
  readonly icon: LucideIcon
  readonly label: string
  readonly info?: string
  readonly options: readonly BandOption[]
}

export const chosenOf = (choice: BandChoice) => choice.options.find((option) => option.chosen)

export const pickOf = (choice: BandChoice) => (value: string) =>
  choice.options.find((option) => option.value === value)?.pick()
