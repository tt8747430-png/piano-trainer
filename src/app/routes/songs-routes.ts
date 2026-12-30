import { createRoute, lazyRouteComponent, notFound } from '@tanstack/react-router'
import { ensureContent } from './content'
import { notFoundIn, shellRoute } from './layout-routes'
import { toPlaylistPath } from './moved-paths'
import { querySearch } from './query-search'
import { songsScreens, groupsScreens } from './screens'
import {
  songsHomeSearch,
  allSongsSearch,
  playlistSearch,
  validateJoinGroupSearch,
  validateSharedSongSearch,
} from './songs-search'

const songsRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/songs',
  ...songsHomeSearch,
  staticData: { pending: 'songs' },
  component: lazyRouteComponent(songsScreens, 'SongsPage'),
})
const publicSongRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/songs/public/$itemId',
  staticData: { pending: 'score' },
  component: lazyRouteComponent(songsScreens, 'PublicSongPage'),
})
const groupsRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/songs/groups',
  component: lazyRouteComponent(groupsScreens, 'GroupsPage'),
})
const joinGroupRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/songs/groups/join',
  validateSearch: validateJoinGroupSearch,
  component: lazyRouteComponent(groupsScreens, 'JoinGroupPage'),
})
const groupRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/songs/groups/$groupId',
  staticData: { pending: 'group' },
  component: lazyRouteComponent(groupsScreens, 'GroupPage'),
})
const sharedPlaylistRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/songs/shared-playlists/$sharedId',
  ...querySearch,
  staticData: { pending: 'shared-playlist' },
  component: lazyRouteComponent(groupsScreens, 'SharedPlaylistPage'),
})
const sharedSongRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/songs/shared',
  staticData: { pending: 'score' },
  validateSearch: validateSharedSongSearch,
  component: lazyRouteComponent(songsScreens, 'SharedSongPage'),
})
const pieceRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/songs/$pieceId',
  staticData: { pending: 'song' },
  notFoundComponent: notFoundIn('songs'),
  beforeLoad: async ({ params, context }) => {
    const { entryIn, shelfOf } = await songsScreens()
    const entry = entryIn(context.songs, context.pieces.getState(), params.pieceId)
    if (!entry || shelfOf(entry.kind) !== 'songs') throw notFound()
    await ensureContent(context.content, 'piece', params.pieceId)
  },
  component: lazyRouteComponent(songsScreens, 'PiecePage'),
})
const movedPlaylistRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/songs/folders/$',
  beforeLoad: toPlaylistPath,
})
const movedSharedPlaylistRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/songs/shared-folders/$',
  beforeLoad: toPlaylistPath,
})
const playlistRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/songs/playlists/$playlistId',
  notFoundComponent: notFoundIn('songs'),
  ...playlistSearch,
  beforeLoad: async ({ params, context }) => {
    const { playlistIn } = await songsScreens()
    const { songs, library } = context
    if (!playlistIn(songs, library.getState(), params.playlistId)) throw notFound()
  },
  staticData: { pending: 'playlist' },
  component: lazyRouteComponent(songsScreens, 'PlaylistPage'),
})
const playlistArchivedRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/songs/playlists/$playlistId/archived',
  ...querySearch,
  notFoundComponent: notFoundIn('songs'),
  beforeLoad: async ({ params, context }) => {
    const { playlistIn } = await songsScreens()
    const { songs, library } = context
    if (!playlistIn(songs, library.getState(), params.playlistId)) throw notFound()
  },
  component: lazyRouteComponent(songsScreens, 'PlaylistArchivedPage'),
})
const allSongsRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/songs/all',
  ...allSongsSearch,
  staticData: { pending: 'all-songs' },
  component: lazyRouteComponent(songsScreens, 'AllSongsPage'),
})
const archiveRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/songs/archive',
  ...querySearch,
  component: lazyRouteComponent(songsScreens, 'ArchivePage'),
})
const trashRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/songs/trash',
  ...querySearch,
  component: lazyRouteComponent(songsScreens, 'TrashPage'),
})
const sectionRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/songs/$pieceId/sections/$section',
  notFoundComponent: notFoundIn('songs'),
  beforeLoad: async ({ params, context }) => {
    const { sectionIn } = await songsScreens()
    const { pieceId, section } = params
    if (!sectionIn(context.songs, context.pieces.getState(), pieceId, section, 'songs'))
      throw notFound()
    await ensureContent(context.content, 'piece', pieceId)
  },
  component: lazyRouteComponent(songsScreens, 'SectionPage'),
})

export const songsRoutes = {
  shell: {
    songsRoute,
    publicSongRoute,
    groupsRoute,
    joinGroupRoute,
    groupRoute,
    sharedPlaylistRoute,
    sharedSongRoute,
    pieceRoute,
    movedPlaylistRoute,
    movedSharedPlaylistRoute,
    playlistRoute,
    playlistArchivedRoute,
    allSongsRoute,
    archiveRoute,
    trashRoute,
    sectionRoute,
  },
}
