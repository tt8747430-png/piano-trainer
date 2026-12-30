import { expect, it } from 'vitest'
import { runTitle } from './run-title'

const SONGS: Readonly<Record<string, string>> = { amazing: 'О, благодать', exercise: 'Этюд' }
const titleOf = (id: string) => SONGS[id]

it.each([
  ['/play/amazing', 'О, благодать'],
  ['/play/amazing?mode=wait&loop=1-4', 'О, благодать'],
  ['/play/deleted-song', 'As saved'],
  ['/play/exercise/five-finger?hands=rh', 'As saved'],
  ['/practice/accompaniment', 'As saved'],
])('names the run at %s after its song as it is called now', (href, title) => {
  expect(runTitle({ title: 'As saved', href }, titleOf)).toBe(title)
})
