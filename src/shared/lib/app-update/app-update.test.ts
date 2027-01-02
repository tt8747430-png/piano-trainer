import { describe, expect, it } from 'vitest'
import { createAppUpdate } from './app-update'

describe('createAppUpdate', () => {
  it('shows a look that timed out as failed', async () => {
    const update = createAppUpdate({ online: () => true, least: 0 })
    update.connect({ look: () => Promise.resolve('timedOut'), install: () => {} })
    await update.check()
    expect(update.status()).toBe('failed')
  })

  it('shows a look that failed while offline as offline', async () => {
    let online = true
    const update = createAppUpdate({ online: () => online, least: 0 })
    update.connect({
      look: () => {
        online = false
        return Promise.reject(new Error('fetch failed'))
      },
      install: () => {},
    })
    await update.check()
    expect(update.status()).toBe('offline')
  })

  it('shows an update lost while the look is still shown as failed', async () => {
    const update = createAppUpdate({ online: () => true, least: 0 })
    update.connect({
      look: () => {
        update.lost()
        return Promise.resolve('downloading')
      },
      install: () => {},
    })
    await update.check()
    expect(update.status()).toBe('failed')
  })

  it('reloads for a version found in another tab when the browser keeps no worker', () => {
    let reloads = 0
    const update = createAppUpdate({ reload: () => (reloads += 1) })
    update.found()
    update.install()
    expect(reloads).toBe(1)
  })
})
