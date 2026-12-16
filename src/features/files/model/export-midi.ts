import { downloadFile, FILE_FORMATS, midiFileTitle } from '@/shared/lib'
import type { Performance } from '@/shared/lib/arrangement'
import { performanceMidi, type PartNames } from '@/shared/lib/schedule'

export interface PlayedMusic {
  readonly performance: Performance
  readonly title: string
  readonly tempo: number
  readonly names: PartNames
  readonly lead?: number
}

export function exportMidi(
  { performance, title, tempo, names, lead }: PlayedMusic,
  fileName: string,
): void {
  downloadFile(
    performanceMidi(performance, { title, tempo, names, ...(lead === undefined ? {} : { lead }) }),
    midiFileTitle(fileName),
    FILE_FORMATS.midi,
  )
}
