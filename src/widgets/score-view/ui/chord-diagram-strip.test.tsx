import { expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { catalogPatterns } from '@/entities/pattern'
import { arrangePiece, ownChoice, type ChartPiece } from '@/entities/piece'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import { allLocalesReady } from '@/shared/i18n'
import { TICKS_PER_BEAT } from '@piano/music'
import { elementIn, SLOT_HOOK } from '@piano/ui/lib'
import '@/styles/index.css'
import { ChordDiagramStrip } from './ChordDiagramStrip'

await allLocalesReady()

const SONG: ChartPiece = {
  id: 'song',
  kind: 'song',
  title: 'Song',
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C G F C G F C G'],
}
const BAR = 4 * TICKS_PER_BEAT
const SETTLED = 400
const performance = arrangePiece(SONG, ownChoice(SONG), catalogPatterns)
const settled = () => new Promise((done) => setTimeout(done, SETTLED))

it.each([
  ['goes where it is swiped to', 4, [[4 * BAR]]],
  ['follows the song again when it was not swiped', 0, []],
])('stays still under a resting finger, and %s', async (_, swiped, gone) => {
  const onGo = vi.fn()
  const store = createSettingsStore()
  const at = (bar: number) => (
    <SettingsStoreProvider store={store}>
      <div style={{ width: 400 }}>
        <ChordDiagramStrip performance={performance} at={bar * BAR} onGo={onGo} />
      </div>
    </SettingsStoreProvider>
  )
  const screen = await render(at(0))
  const row = elementIn(screen.container, '[role=group]', HTMLElement)
  const slot = elementIn(row, SLOT_HOOK.is('chord-slot'), HTMLElement)?.offsetWidth ?? 0
  if (!row) throw new Error('The strip was not drawn')
  const finger = new Touch({ identifier: 1, target: row })
  const touch = (type: string, touches: Touch[]) =>
    row.dispatchEvent(new TouchEvent(type, { bubbles: true, touches, changedTouches: [finger] }))
  row.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch' }))
  touch('touchstart', [finger])
  await screen.rerender(at(1))
  await settled()
  expect(row.scrollLeft).toBe(0)
  expect(onGo).not.toHaveBeenCalled()
  row.scrollTo({ left: swiped * slot, behavior: 'instant' })
  await settled()
  touch('touchend', [])
  await settled()
  expect(onGo.mock.calls).toEqual(gone)
  if (gone.length === 0) await expect.poll(() => row.scrollLeft).toBe(slot)
})
