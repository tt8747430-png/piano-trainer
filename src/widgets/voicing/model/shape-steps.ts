import { lowestFirst, type Midi, type PitchClass } from '@piano/music'
import { toggled } from '@/shared/lib'

export interface ShapeStep {
  readonly keys: readonly Midi[]
  readonly root: PitchClass | null
}

export type ShapeSteps = readonly [ShapeStep, ...ShapeStep[]]

export const lastStep = (steps: ShapeSteps): ShapeStep => steps.at(-1) ?? steps[0]

export const playedShape = ({ keys, root }: ShapeStep, together: readonly Midi[]): ShapeStep =>
  together.length > 1
    ? { keys: lowestFirst(together), root: null }
    : { keys: lowestFirst([...keys, ...together]), root }

function after(steps: ShapeSteps, next: ShapeStep): ShapeSteps {
  const same = next.keys.join() === lastStep(steps).keys.join()
  return same ? steps : [...steps, next]
}

export const afterPlayed = (steps: ShapeSteps, together: readonly Midi[]): ShapeSteps =>
  after(steps, playedShape(lastStep(steps), together))

export function afterTap(steps: ShapeSteps, key: Midi): ShapeSteps {
  const { keys, root } = lastStep(steps)
  return after(steps, { keys: lowestFirst(toggled(keys, key)), root })
}

export function takenBack([first, ...later]: ShapeSteps): ShapeSteps {
  return [first, ...later.slice(0, -1)]
}

export function withRoot([first, ...later]: ShapeSteps, root: PitchClass): ShapeSteps {
  const last = later.at(-1)
  return last ? [first, ...later.slice(0, -1), { ...last, root }] : [{ ...first, root }]
}
