import 'vitest-browser-react'
import { beforeAll, beforeEach } from 'vitest'
import { commands } from 'vitest/browser'

function emptyStorage() {
  window.dispatchEvent(new Event('pagehide'))
  localStorage.clear()
  sessionStorage.clear()
}

emptyStorage()

beforeAll(() => commands.ownFrame(location.href))
beforeEach(emptyStorage)
