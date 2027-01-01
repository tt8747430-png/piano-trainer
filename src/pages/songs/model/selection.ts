import { withChosen } from '@piano/ui/lib'

export function chosenAmong<Key>(place: readonly Key[], chosen: ReadonlySet<Key>): Key[] {
  return place.filter((key) => chosen.has(key))
}

export function toggledAll<Key>(
  inSight: readonly Key[],
  chosen: ReadonlySet<Key>,
): ReadonlySet<Key> {
  return withChosen(chosen, inSight, !inSight.every((key) => chosen.has(key)))
}
