import { expect, it } from 'vitest'
import { writeZip } from '../zip'
import { MxlTooLargeError, unpackingRoom, unzipMusic } from './mxl'

it.each([
  ['packed', false],
  ['stored', true],
])('stops opening an archive of %s files that grows past its room', async (_, stored) => {
  const files = ['a.xml', 'b.xml'].map((name) => ({ name, data: new Uint8Array(600), stored }))
  const archive = await writeZip(files)
  await expect(unzipMusic(archive, unpackingRoom(1000))).rejects.toBeInstanceOf(MxlTooLargeError)
  expect(await unzipMusic(archive, unpackingRoom(1200))).toHaveLength(2)
})
