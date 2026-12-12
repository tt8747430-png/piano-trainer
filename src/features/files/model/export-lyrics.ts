import { downloadFile, fileTitle } from '@/shared/lib'
import { lyricsText, type Performance } from '@/shared/lib/arrangement'

export function exportLyrics(performance: Performance, title: string): void {
  downloadFile(
    new TextEncoder().encode(`${title}\n\n${lyricsText(performance)}\n`),
    `${fileTitle(title)}.txt`,
    'text/plain;charset=utf-8',
  )
}
