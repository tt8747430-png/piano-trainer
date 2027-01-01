import '@/styles/index.css'
import { expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { elementIn, SLOT_HOOK } from '../lib'
import { CanvasZoomHost, type CanvasZoom } from './canvas-zoom'
import { PageCanvas } from './PageCanvas'

const COVERED = 150

it('fits the page above the panel that covers the sheet', async () => {
  const given: { zoom: CanvasZoom | null } = { zoom: null }
  const screen = await render(
    <CanvasZoomHost
      value={(zoom) => {
        given.zoom = zoom
      }}
    >
      <div style={{ width: 300, height: 400 }}>
        <PageCanvas covered={{ bottom: COVERED }}>
          <div {...SLOT_HOOK.on('sheet-page')} style={{ width: 400, height: 560 }} />
        </PageCanvas>
      </div>
    </CanvasZoomHost>,
  )
  const bottom = (slot: 'sheet-page' | 'page-canvas') =>
    elementIn(screen.container, SLOT_HOOK.is(slot), HTMLElement)?.getBoundingClientRect().bottom ??
    0
  await expect.poll(() => given.zoom).not.toBeNull()
  given.zoom?.fitPage()
  expect(bottom('sheet-page')).toBeLessThanOrEqual(bottom('page-canvas') - COVERED)
})
