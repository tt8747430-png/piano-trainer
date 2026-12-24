import { expect, it } from 'vitest'
import {
  deviceRecording,
  keepRecordingFile,
  recordingBytes,
  sweepRecordingFiles,
} from './recording-files'

const DAY = 24 * 60 * 60 * 1000
const text = async (id: string) => {
  const bytes = await recordingBytes(deviceRecording(id))
  return bytes && new TextDecoder().decode(bytes)
}

it('keeps a recording on the device and gives its bytes back', async () => {
  await keepRecordingFile('one', new Blob(['la la']))
  expect(await text('one')).toBe('la la')
  expect(await text('never kept')).toBeNull()
})

it('sweeps only the files no song uses, and never one added today', async () => {
  const now = 10 * DAY
  await keepRecordingFile('used', new Blob(['used']), 0)
  await keepRecordingFile('left', new Blob(['left']), 0)
  await keepRecordingFile('new', new Blob(['new']), now - 1000)
  await sweepRecordingFiles(new Set([deviceRecording('used')]), now)
  expect([await text('used'), await text('left'), await text('new')]).toEqual(['used', null, 'new'])
})
