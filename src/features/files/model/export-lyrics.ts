import { downloadFile, FILE_FORMATS, fileTitle } from '@/shared/lib'
import { lyricsText, type Performance } from '@piano/music/arrangement'

export interface SungMovement {
  readonly title?: string
  readonly performance: Pick<Performance, 'bars' | 'notes'>
}

export function lyricsFileText(
  title: string,
  authors: readonly string[],
  movements: readonly SungMovement[],
): string {
  const sung = movements.flatMap((movement) => {
    const words = lyricsText(movement.performance)
    if (words === '') return []
    return movement.title ? [movement.title, words] : [words]
  })
  return `${[[title, ...authors].join('\n'), ...sung].join('\n\n')}\n`
}

export function exportLyrics(
  title: string,
  authors: readonly string[],
  movements: readonly SungMovement[],
): void {
  downloadFile(
    new TextEncoder().encode(lyricsFileText(title, authors, movements)),
    fileTitle(title),
    FILE_FORMATS.text,
  )
}
