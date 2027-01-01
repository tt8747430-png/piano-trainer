import type { Combo } from '@piano/ui/lib'

export const PLAYER_KEYS = {
  play: { key: ' ' },
  replay: { key: ' ', alt: true },
  halfSpeed: { key: ' ', shift: true },
  back: { key: 'ArrowLeft' },
  next: { key: 'ArrowRight' },
  faster: { key: 'ArrowUp' },
  slower: { key: 'ArrowDown' },
  loop: { code: 'KeyR' },
  metronome: { code: 'KeyM' },
  nextPiece: { code: 'KeyN' },
  sectionBefore: { key: 'ArrowLeft', alt: true },
  sectionAfter: { key: 'ArrowRight', alt: true },
  randomPlace: { key: 'ArrowDown', alt: true },
  start: { key: 'Home' },
  reachBack: { key: 'ArrowLeft', shift: true },
  reachNext: { key: 'ArrowRight', shift: true },
  reachStart: { key: 'Home', shift: true },
  reachEnd: { key: 'End', shift: true },
  print: { code: 'KeyP', mod: true },
  close: { key: 'Escape' },
} as const satisfies Record<string, Combo>
