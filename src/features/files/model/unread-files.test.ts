import { expect, it } from 'vitest'
import { openedFile } from './opened-file'
import { readSongFiles } from './read-song-files'
import { readSafely } from './song-of-music-xml'

it('says a score is broken when it cannot be made a song', () => {
  const thrown = new Error('no such staff')
  const failing = () => {
    throw thrown
  }
  expect(readSafely(failing)).toEqual({ ok: false, problem: 'broken', thrown })
})

it('says a file the system no longer gives could not be read', async () => {
  const gone = await openedFile({
    name: 'gone.mid',
    getFile: () => Promise.reject(new Error('NotFoundError')),
  })
  expect(await readSongFiles([gone])).toEqual({ ok: false, problem: 'not-read' })
})
