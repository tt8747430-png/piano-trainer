import { downloadFile, FILE_FORMATS, fileNamed, fileTitle, midiFileTitle } from '@/shared/lib'
import type { Performance } from '@/shared/lib/arrangement'
import { performanceMidi, type PartNames } from '@/shared/lib/schedule'
import { writeZip } from '@/shared/lib/zip'

export interface PlayedMusic {
  readonly performance: Performance
  readonly title: string
  readonly tempo: number
  readonly names: PartNames
  readonly lead?: number
}

const midiOf = ({ performance, title, tempo, names, lead }: PlayedMusic) =>
  performanceMidi(performance, { title, tempo, names, ...(lead === undefined ? {} : { lead }) })

export function exportMidi(music: PlayedMusic, fileName: string): void {
  downloadFile(midiOf(music), midiFileTitle(fileName), FILE_FORMATS.midi)
}

export const movementMidiFiles = (movements: readonly PlayedMusic[], fileName: string) =>
  movements.map((movement, at) => ({
    name: fileNamed(fileTitle(`${fileName} ${at + 1}`), FILE_FORMATS.midi),
    data: midiOf(movement),
  }))

export function exportMovementsMidi(movements: readonly PlayedMusic[], fileName: string): void {
  downloadFile(
    writeZip(movementMidiFiles(movements, fileName)),
    fileTitle(fileName),
    FILE_FORMATS.zip,
  )
}
