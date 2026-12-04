import { pitchClass, plainSpelling, writtenName, type Midi } from '@/shared/lib/music'

export const logKeyName = (key: Midi): string =>
  writtenName(key, plainSpelling(pitchClass(key), true)).replace('#', '♯')

const pad = (value: number, length = 2) => String(value).padStart(length, '0')

export function logClock(epoch: number): string {
  const at = new Date(epoch)
  return `${pad(at.getHours())}:${pad(at.getMinutes())}:${pad(at.getSeconds())}.${pad(at.getMilliseconds(), 3)}`
}

export const pedalDown = (value: number): boolean => value >= 64
