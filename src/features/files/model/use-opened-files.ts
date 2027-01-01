import { useEffect, useEffectEvent } from 'react'
import { openedFile, type FileHandle } from './opened-file'
import type { SongFile } from './read-song-files'

interface LaunchParams {
  readonly files?: readonly FileHandle[]
}

declare global {
  interface Window {
    readonly launchQueue?: {
      readonly setConsumer: (consumer: (params: LaunchParams) => void) => void
    }
  }
}

export function useOpenedFiles(onFiles: (files: readonly SongFile[]) => void): void {
  const opened = useEffectEvent(onFiles)
  useEffect(() => {
    window.launchQueue?.setConsumer(({ files = [] }) => {
      if (files.length === 0) return
      void Promise.all(files.map(openedFile)).then(opened)
    })
  }, [])
}
