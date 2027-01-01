import { expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { elementsIn, SLOT_HOOK } from '@piano/ui/lib'
import { barUnderPoint } from './bar-under'
import { BAR_ENDS_HOOK, FIRST_BAR_HOOK, LOOP_SYSTEM_HOOK } from './dom-hooks'
import { lineOfBar } from './next-line'
import { ownSheet } from './own-sheet'

function Pane({ left, firsts }: { left: number; firsts: readonly number[] }) {
  return (
    <div
      {...SLOT_HOOK.on('score-scroller')}
      style={{ position: 'fixed', left, top: 0, width: 200, height: 400 }}
    >
      {firsts.map((first) => (
        <div
          key={first}
          {...SLOT_HOOK.on('sheet-system')}
          {...LOOP_SYSTEM_HOOK.on()}
          {...FIRST_BAR_HOOK.on(first)}
          {...BAR_ENDS_HOOK.on('100,200')}
          style={{ height: 100 }}
        />
      ))}
    </div>
  )
}

it('looks for bars and lines only in its own of two sheets side by side', async () => {
  const { container } = await render(
    <>
      <Pane left={0} firsts={[0, 2, 4]} />
      <Pane left={200} firsts={[4, 6, 8]} />
    </>,
  )
  const lines = elementsIn(container, SLOT_HOOK.is('sheet-system'), HTMLElement)
  const [inFirst, , fourth, inSecond] = lines
  expect(inFirst && barUnderPoint(150, 50, ownSheet(inFirst))).toBe(1)
  expect(inSecond && barUnderPoint(350, 50, ownSheet(inSecond))).toBe(5)
  expect(inFirst && lineOfBar(5, inFirst)).toBe(fourth)
  expect(inSecond && lineOfBar(5, inSecond)).toBe(inSecond)
})
