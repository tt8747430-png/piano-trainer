import type { SongFile } from './read-song-files'

export interface FileHandle {
  readonly name: string
  readonly getFile: () => Promise<SongFile>
}

export const openedFile = (handle: FileHandle): Promise<SongFile> =>
  handle.getFile().catch((error: unknown) => ({
    name: handle.name,
    size: 0,
    arrayBuffer: () => Promise.reject(error),
  }))
