import { downloadFile, FILE_FORMATS, fileNamed, fileTitle, midiFileTitle } from '@/shared/lib'
import type { Performance } from '@piano/music/arrangement'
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

export interface PlayedMovement extends PlayedMusic {
  readonly fileName: string
}

export const movementMidiFiles = (movements: readonly PlayedMovement[]) =>
  movements.map((movement) => ({
    name: fileNamed(fileTitle(movement.fileName), FILE_FORMATS.midi),
    data: midiOf(movement),
  }))

export async function exportMovementsMidi(
  movements: readonly PlayedMovement[],
  title: string,
): Promise<void> {
  downloadFile(await writeZip(movementMidiFiles(movements)), fileTitle(title), FILE_FORMATS.zip)
}
