import type { ContentEditingPort } from '@/shared/api/content-editing'
import type { GroupsPort, LearnerGroup } from '@/shared/api/groups'
import type { PublicLibrary } from '@/shared/api/public-library'

const answer = <T>(value: T) => Promise.resolve({ ok: true, value } as const)
const done = () => answer(undefined)

const GROUP: LearnerGroup = {
  id: 'example',
  name: 'Piano class',
  picture: 'piano',
  paint: 'sky',
  mine: true,
  inviteCode: 'EXAMPLE',
  inviteOpen: true,
  members: 4,
}

export const GROUPS: GroupsPort = {
  groups: () => answer([GROUP]),
  members: () => answer([]),
  create: (name) => answer({ ...GROUP, name }),
  rename: done,
  setInviteOpen: done,
  remove: done,
  leave: done,
  removeMember: done,
  invite: () => answer(null),
  join: () => answer(GROUP.id),
  shared: () => answer([]),
  share: done,
  unshare: done,
  writeSongs: done,
}

export const PUBLIC_LIBRARY: PublicLibrary = {
  browse: () => answer([]),
  item: () => answer(null),
  publish: ({ sourceId, version }) => answer({ sourceId, version, id: 'example', hidden: false }),
  unpublish: done,
  mine: () => answer([]),
  save: () => answer(1),
  report: () => answer('sent'),
  rate: (_id, stars) => answer({ average: stars, count: 1 }),
  myRating: () => answer(null),
}

export const CONTENT_EDITING: ContentEditingPort = {
  published: () => answer(null),
  publishedAmong: (_, ids) => answer(ids),
  create: done,
  drafts: () => answer([]),
  draft: () => answer(null),
  saveDraft: done,
  discardDraft: done,
  publish: () => answer('1'),
  kept: () => answer(null),
  versions: () => answer([]),
  restore: done,
  unpublish: done,
  remove: done,
}
