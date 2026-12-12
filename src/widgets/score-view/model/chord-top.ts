export const chordTop = (size: number, middle: number | null): number =>
  middle === null ? -2 - size : middle - size / 2
