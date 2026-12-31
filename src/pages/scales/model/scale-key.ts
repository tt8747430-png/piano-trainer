import {
  writtenKey,
  keyMode,
  noteFromParam,
  type Key,
  type NoteParam,
  type ScaleKind,
} from '@piano/music'

export function keyOfScale(root: NoteParam, kind: ScaleKind): Key | null {
  const mode = keyMode(kind)
  return mode === null ? null : writtenKey({ tonic: noteFromParam(root), minor: mode === 'minor' })
}
