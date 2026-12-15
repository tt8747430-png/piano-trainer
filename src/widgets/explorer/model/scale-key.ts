import {
  circleKey,
  keyMode,
  noteFromParam,
  pitchClassOf,
  type Key,
  type NoteParam,
  type ScaleKind,
} from '@/shared/lib/music'

export function keyOfScale(root: NoteParam, kind: ScaleKind): Key | null {
  const mode = keyMode(kind)
  return mode === null ? null : circleKey(pitchClassOf(noteFromParam(root)), mode === 'minor')
}
