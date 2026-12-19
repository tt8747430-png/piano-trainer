import { isRedirect } from '@tanstack/react-router'
import { describe, expect, it } from 'vitest'
import { toPlaylistPath } from './moved-paths'

const movedTo = (pathname: string, search: Readonly<Record<string, unknown>> = {}) => {
  try {
    toPlaylistPath({ location: { pathname, search } })
  } catch (thrown) {
    if (isRedirect(thrown)) return { href: thrown.options.href, replace: thrown.options.replace }
    throw thrown
  }
  return null
}

describe('a link to a playlist from before playlists were named so', () => {
  it('opens the playlist, keeping its view', () => {
    expect(movedTo('/songs/folders/folder-3', { sort: 'title' })).toEqual({
      href: '/songs/playlists/folder-3?sort=title',
      replace: true,
    })
  })

  it('opens the playlist’s archive', () => {
    expect(movedTo('/songs/folders/folder-3/archived')).toEqual({
      href: '/songs/playlists/folder-3/archived',
      replace: true,
    })
  })

  it('opens a playlist shared with a group', () => {
    expect(movedTo('/songs/shared-folders/0b6f2c4e')).toEqual({
      href: '/songs/shared-playlists/0b6f2c4e',
      replace: true,
    })
  })
})
