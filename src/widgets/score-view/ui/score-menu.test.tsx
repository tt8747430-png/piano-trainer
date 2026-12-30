import { expect, it } from 'vitest'
import { cdp, page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { readDraft } from '@/entities/piece'
import { createEditorStore, ScoreEditorContext, stillEditor } from '@/features/edit-score'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import { allLocalesReady } from '@/shared/i18n'
import { ShortcutsProvider } from '@piano/ui/lib'
import '@/styles/index.css'
import { ScoreMenu } from './ScoreMenu'

await allLocalesReady()

const HOLD = 600

const opened = async () => {
  const store = createEditorStore(
    readDraft({
      key: 'C',
      meter: '4/4',
      tempo: 80,
      pattern: 'r1',
      lines: ['{verse} C'],
      hands: { rh: 'C5/1 D5/1 E5/1 F5/1', lh: 'C3/4' },
    }),
    () => undefined,
  )
  await render(
    <SettingsStoreProvider store={createSettingsStore()}>
      <ScoreEditorContext value={stillEditor(store)}>
        <ShortcutsProvider mac>
          <ScoreMenu>
            <p>Music</p>
          </ScoreMenu>
        </ShortcutsProvider>
      </ScoreEditorContext>
    </SettingsStoreProvider>,
  )
  await page.getByText('Music').click({ button: 'right' })
  const menu = page.getByRole('menu')
  await expect.element(menu).toBeVisible()
  await Promise.all(document.getAnimations().map((each) => each.finished.catch(() => null)))
  return menu
}

async function fingerHeldOn(element: Element) {
  const frame = window.frameElement?.getBoundingClientRect() ?? new DOMRect()
  const scale = window.frameElement ? frame.width / window.innerWidth : 1
  const box = element.getBoundingClientRect()
  const point = {
    x: frame.x + (box.x + box.width / 2) * scale,
    y: frame.y + (box.y + box.height / 2) * scale,
  }
  await cdp().send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point] })
  await new Promise((resolve) => setTimeout(resolve, HOLD))
}

it('stays where it is while a finger is held on one of its rows', async () => {
  const menu = await opened()
  const row = menu.getByRole('menuitem', { name: 'Chords, text, dynamics' })
  const before = row.element().getBoundingClientRect()
  await fingerHeldOn(row.element())
  const { x, y } = row.element().getBoundingClientRect()
  expect([Math.round(x), Math.round(y)]).toEqual([Math.round(before.x), Math.round(before.y)])
  await cdp().send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
})
