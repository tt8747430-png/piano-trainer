import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { arrangePiece, ownChoice, type ChartPiece } from '@/entities/piece'
import { catalogPatterns } from '@/entities/pattern'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import { SheetMusic } from './SheetMusic'

await allLocalesReady()

const SONG: ChartPiece = {
  id: 'song',
  kind: 'song',
  title: 'Song',
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C G F C G F C G F C G F C G F C'],
}
const performance = arrangePiece(SONG, ownChoice(SONG), catalogPatterns)

const Panorama = ({ current }: { current: number }) => (
  <SettingsStoreProvider store={createSettingsStore()}>
    <div style={{ position: 'fixed', inset: '0 0 auto', height: 200 }}>
      <SheetMusic
        title="Song"
        performance={performance}
        headings={[]}
        current={current}
        playing
        loop={null}
        fingers={false}
        names={false}
        positions={false}
        muted={undefined}
        onJump={() => {}}
        onLoopChange={() => {}}
      />
    </div>
  </SettingsStoreProvider>
)

const staves = () =>
  [...document.querySelectorAll('svg g.staff')].map((staff) => staff.getBoundingClientRect())

it('fits every staff of the panorama into a low screen', async () => {
  await page.viewport(844, 390)
  await render(<Panorama current={0} />)
  await expect.poll(() => staves().length, { timeout: 10_000 }).toBeGreaterThan(1)
  await expect.poll(() => Math.max(...staves().map((box) => box.bottom))).toBeLessThanOrEqual(200)
})

it('follows the playhead along the panorama', async () => {
  await page.viewport(844, 390)
  const screen = await render(<Panorama current={0} />)
  await expect.poll(() => staves().length, { timeout: 10_000 }).toBeGreaterThan(1)
  await screen.rerender(<Panorama current={performance.beatGroups.length - 1} />)
  const last = () => staves().at(-1)?.left ?? Number.NaN
  await expect.poll(last).toBeLessThan(844)
})
