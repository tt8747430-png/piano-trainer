import { describe, expect, it } from 'vitest'
import { contentFileUrl, recordedFile, recordingOf } from './recording-file'

const BASE = 'https://project.supabase.co/storage/v1/object/public/content'

describe('recording files', () => {
  it('plays a row’s recording from its path in the content bucket', () => {
    expect(
      recordingOf({ start: 3.26, tempo: 73, file: 'pieces/romashki-vocal.m4a' }, BASE),
    ).toEqual({
      start: 3.26,
      tempo: 73,
      src: `${BASE}/pieces/romashki-vocal.m4a`,
    })
  })

  it('plays nothing when the row names no file', () => {
    expect(recordingOf({ start: 1, tempo: 90 }, BASE)).toBeUndefined()
    expect(recordingOf(undefined, BASE)).toBeUndefined()
  })

  it('keeps the path when the recording is written back to its row', () => {
    const src = contentFileUrl('pieces/a.m4a', BASE)
    expect(recordedFile({ src, start: 0, tempo: 60, tuning: 442 }, BASE)).toEqual({
      start: 0,
      tempo: 60,
      tuning: 442,
      file: 'pieces/a.m4a',
    })
  })

  it('drops an address outside the bucket, as a row cannot hold it', () => {
    expect(recordedFile({ src: 'blob:abc', start: 0, tempo: 60 }, BASE)).toEqual({
      start: 0,
      tempo: 60,
    })
  })
})
