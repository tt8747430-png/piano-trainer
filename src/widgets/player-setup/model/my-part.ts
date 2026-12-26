import { playersOf, type LaidOut } from '@/entities/piece'

export const PIANO = 'piano'

export const besidePiano = (music: LaidOut) =>
  playersOf(music).filter((player) => player.id !== PIANO)

export const choosesPart = (music: LaidOut): boolean => besidePiano(music).length > 0
