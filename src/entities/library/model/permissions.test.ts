import { describe, expect, it } from 'vitest'
import { can } from './permissions'

const APPS_PLAYLIST = { editable: false }

describe("a learner in one of the app's own playlists", () => {
  it('moves a song from it to a playlist of their own', () => {
    expect(can({ role: 'learner' }, 'moveOut', APPS_PLAYLIST)).toBe(true)
    expect(can(null, 'moveOut', APPS_PLAYLIST)).toBe(true)
  })

  it('puts no song into it', () => {
    expect(can({ role: 'learner' }, 'moveIn', APPS_PLAYLIST)).toBe(false)
  })
})
