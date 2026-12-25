import type {} from '@vitest/browser-playwright'
import type { BrowserCommand } from 'vitest/node'

const FRAME_NAME = 'vitest-iframe'
const WAIT_MS = 5000
const STEP_MS = 10

export const ownFrame: BrowserCommand<[address: string]> = async ({ page }, address) => {
  const deadline = Date.now() + WAIT_MS
  const alone = () => {
    const frames = page.frames().filter((frame) => frame.name() === FRAME_NAME)
    return frames.length === 1 && frames[0]?.url() === address
  }
  while (!alone()) {
    if (Date.now() > deadline) throw new Error('The frame of an earlier test file is still open')
    await page.waitForTimeout(STEP_MS)
  }
}

declare module 'vitest/browser' {
  interface BrowserCommands {
    ownFrame: (address: string) => Promise<void>
  }
}
