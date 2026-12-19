type LibraryRole = 'learner' | 'editor' | 'admin'

export type LibraryAct =
  | 'open'
  | 'sort'
  | 'favourite'
  | 'editScore'
  | 'archiveSong'
  | 'addSong'
  | 'importSong'
  | 'moveIn'
  | 'moveOut'
  | 'renamePlaylist'
  | 'recolourPlaylist'
  | 'archivePlaylist'
  | 'deletePlaylist'
  | 'deleteSong'
  | 'addPlaylist'
  | 'reorder'
  | 'rename'
  | 'remove'
  | 'add'

export type LibraryTarget =
  | {
      readonly editable: boolean
    }
  | { readonly curriculum: 'level' | 'chapter' | 'shelf' }

export type LibraryActor = { readonly role: LibraryRole } | null

const ANYONE_ON_FIXED: ReadonlySet<LibraryAct> = new Set([
  'open',
  'sort',
  'favourite',
  'editScore',
  'archiveSong',
])

const EDITORS_ON_FIXED: ReadonlySet<LibraryAct> = new Set([
  'addSong',
  'importSong',
  'moveIn',
  'moveOut',
])

const editsContent = (actor: LibraryActor) => actor?.role === 'editor' || actor?.role === 'admin'

export function can(actor: LibraryActor, act: LibraryAct, target: LibraryTarget): boolean {
  if ('curriculum' in target) return editsContent(actor)
  if (target.editable) return true
  if (ANYONE_ON_FIXED.has(act)) return true
  return editsContent(actor) && EDITORS_ON_FIXED.has(act)
}
