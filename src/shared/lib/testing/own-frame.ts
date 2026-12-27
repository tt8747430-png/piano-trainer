import type {} from '@vitest/browser-playwright'
import type { BrowserCommand, BrowserCommandContext } from 'vitest/node'

type Page = BrowserCommandContext['page']

const FRAME_NAME = 'vitest-iframe'
const WAIT_MS = 5000
const STEP_MS = 10

const deliverFrameEvents = (page: Page) => page.evaluate(() => document.readyState)

export const ownFrame: BrowserCommand<[address: string]> = async ({ page }, address) => {
  const deadline = Date.now() + WAIT_MS
  const open = () =>
    page
      .frames()
      .filter((frame) => frame.name() === FRAME_NAME)
      .map((frame) => frame.url())
  const alone = () => {
    const [first, ...others] = open()
    return first === address && others.length === 0
  }
  while (!alone()) {
    if (Date.now() > deadline)
      throw new Error(`Only ${address} should be open, not: ${open().join(', ') || 'nothing'}`)
    await deliverFrameEvents(page)
    await page.waitForTimeout(STEP_MS)
  }
}

declare module 'vitest/browser' {
  interface BrowserCommands {
    ownFrame: (address: string) => Promise<void>
  }
}
