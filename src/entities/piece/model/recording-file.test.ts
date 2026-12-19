import { describe, expect, it } from 'vitest'
import { contentFileUrl, recordedFile, recordingsOf } from './recording-file'

const BASE = 'https://project.supabase.co/storage/v1/object/public/content'
const SYNC = [{ bar: 1, at: 3.26 }]

describe('recording files', () => {
  it('plays a row’s recordings from their paths in the content bucket', () => {
    expect(
      recordingsOf([{ id: 'r1', sync: SYNC, file: 'pieces/romashki-vocal.m4a' }], BASE),
    ).toEqual([{ id: 'r1', sync: SYNC, src: `${BASE}/pieces/romashki-vocal.m4a` }])
  })

  it('plays no recording whose row names no file', () => {
    expect(recordingsOf([{ id: 'r1', sync: SYNC }], BASE)).toEqual([])
    expect(recordingsOf(undefined, BASE)).toEqual([])
  })

  it('keeps the path when the recording is written back to its row', () => {
    const src = contentFileUrl('pieces/a.m4a', BASE)
    expect(recordedFile({ id: 'r2', src, sync: SYNC, tuning: 442 }, BASE)).toEqual({
      id: 'r2',
      sync: SYNC,
      tuning: 442,
      file: 'pieces/a.m4a',
    })
  })

  it('drops an address outside the bucket, as a row cannot hold it', () => {
    expect(recordedFile({ id: 'r1', src: 'blob:abc', sync: SYNC }, BASE)).toEqual({
      id: 'r1',
      sync: SYNC,
    })
  })
})
