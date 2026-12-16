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
  | 'renameFolder'
  | 'recolourFolder'
  | 'archiveFolder'
  | 'deleteFolder'
  | 'deleteSong'
  | 'addFolder'
  | 'reorder'
  | 'rename'
  | 'remove'
  | 'add'

export type LibraryTarget =
  | {
      readonly builtIn: boolean
    }
  | { readonly curriculum: 'level' | 'chapter' | 'shelf' }

export type LibraryActor = { readonly role: LibraryRole } | null

const EVERYONE_BUILT_IN: ReadonlySet<LibraryAct> = new Set([
  'open',
  'sort',
  'favourite',
  'editScore',
  'archiveSong',
])

const EDITOR_BUILT_IN: ReadonlySet<LibraryAct> = new Set([
  'addSong',
  'importSong',
  'moveIn',
  'moveOut',
])

const editsContent = (actor: LibraryActor) => actor?.role === 'editor' || actor?.role === 'admin'

export function can(actor: LibraryActor, act: LibraryAct, target: LibraryTarget): boolean {
  if ('curriculum' in target) return editsContent(actor)
  if (!target.builtIn) return true
  if (EVERYONE_BUILT_IN.has(act)) return true
  return editsContent(actor) && EDITOR_BUILT_IN.has(act)
}
