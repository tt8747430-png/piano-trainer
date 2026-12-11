import type { Page } from '@playwright/test'
import { expect, test } from './fixtures'

async function span(page: Page, area: string) {
  const box = await page.locator(`[data-area="${area}"]`).first().boundingBox()
  if (!box) throw new Error(`no ${area} on the screen`)
  return { top: Math.round(box.y), bottom: Math.round(box.y + box.height) }
}

async function engraved(page: Page) {
  await page.locator('[data-slot="score"] svg g.note').first().waitFor()
}

test('the music stands still as Practise switches to Wait, and the editor’s work fills under its bar, the keys at its foot', async ({
  page,
}) => {
  await page.goto('/play/bz5')
  await engraved(page)
  const sheet = await span(page, 'sheet')
  expect.soft((await span(page, 'keys')).top).toBe(sheet.bottom)

  await page.goto('/play/bz5?mode=wait')
  await engraved(page)
  expect.soft((await span(page, 'keys')).top).toBe((await span(page, 'sheet')).bottom)

  await page.goto('/edit/bz5')
  await engraved(page)
  const work = await span(page, 'work')
  expect.soft(work.top).toBe((await span(page, 'bar')).bottom)
  const keys = await span(page, 'keys')
  if (test.info().project.name === 'laptop') expect.soft(keys.bottom).toBe(work.bottom)
  else expect.soft(keys.top).toBe(work.bottom)
  const panel = page.locator('[data-area="work"] > aside')
  if (await panel.isVisible()) {
    const box = await panel.boundingBox()
    expect.soft(Math.round(box?.y ?? 0)).toBe((await span(page, 'bar')).bottom)
  }
})
