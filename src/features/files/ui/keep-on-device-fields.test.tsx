import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import type { DeviceStorage } from '@/shared/api/device-storage'
import { KeepOnDeviceFields } from './KeepOnDeviceFields'

const MB = 1_000_000

it('counts the device again once the piano sound is downloaded', async () => {
  let used = 2 * MB
  const storage: DeviceStorage = {
    estimate: async () => ({ used, quota: 1000 * MB }),
    persisted: async () => false,
    persist: async () => false,
  }
  const screen = await render(<KeepOnDeviceFields storage={storage} piano={0} />)
  const [songs, piano] = [page.getByRole('definition').first(), page.getByRole('definition').last()]
  await expect.element(songs).toHaveTextContent('2 MB')
  used = 11 * MB
  await screen.rerender(<KeepOnDeviceFields storage={storage} piano={9 * MB} />)
  await expect.element(piano).toHaveTextContent('9 MB')
  await expect.element(songs).toHaveTextContent('2 MB')
})
