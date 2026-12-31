import type { TransportKeys } from '@piano/ui/music'
import type { LucideIcon } from 'lucide-react'

export interface PlayerBarPlayback {
  readonly playing: boolean
  readonly resumes: boolean
  readonly startLabel?: string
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

export const speedShown = (speed: number): number => Math.round(speed * 10) / 10

export const playWord = ({ playing, resumes }: Pick<PlayerBarPlayback, 'playing' | 'resumes'>) =>
  playing ? (resumes ? 'playerBar.pause' : 'stop') : 'playerBar.play'

interface PlayerBarOption {
  readonly value: string
  readonly label: string
  readonly detail?: string
  readonly chosen: boolean
  pick(): void
}

export interface PlayerBarChoice {
  readonly key: string
  readonly icon: LucideIcon
  readonly label: string
  readonly info?: string
  readonly options: readonly PlayerBarOption[]
}

export const chosenOf = (choice: PlayerBarChoice) => choice.options.find((option) => option.chosen)

export const pickOf = (choice: PlayerBarChoice) => (value: string) =>
  choice.options.find((option) => option.value === value)?.pick()
