import { createMemoryHistory } from '@tanstack/react-router'
import { filesContent } from '@/shared/api/content'
import { createMemoryStorage } from '@/shared/lib'
import { heardUntil, untilTestEnds } from '@/shared/test/listeners'
import { createStores } from '../composition-root'
import { createAppRouter, type AppRouter, type RouterContext } from '../router'

export function testContext(): RouterContext {
  const stores = createStores({ storage: createMemoryStorage(), otherTabs: new EventTarget() })
  return { ...stores, content: filesContent() }
}

export function testRouter(path = '/'): AppRouter {
  return heardUntil(untilTestEnds(), () =>
    createAppRouter({ history: createMemoryHistory({ initialEntries: [path] }), ...testContext() }),
  )
}
