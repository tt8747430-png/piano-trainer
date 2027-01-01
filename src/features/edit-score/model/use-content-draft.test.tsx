import { expect, it, vi } from 'vitest'
import { renderHook } from 'vitest-browser-react'
import type { ReactNode } from 'react'
import { blankProgression, catalogProgressionItems } from '@/entities/progression-library'
import {
  DRAFT_CHANGED,
  type ContentDraft,
  type ContentEditingPort,
} from '@/shared/api/content-editing'
import type { NetResult } from '@/shared/api/network'
import { EMPTY_CONTENT_EDITING } from '@/shared/api/content-editing/testing/empty'
import { ContentEditingProvider } from '@/shared/lib/content-editing'
import { useProgressionDraft } from './use-progression-draft'

const wrapper = ({ children }: { children: ReactNode }) => (
  <ContentEditingProvider editing={EMPTY_CONTENT_EDITING}>{children}</ContentEditingProvider>
)

it.each([
  ['a blank with nothing saved', blankProgression('gone', ''), true],
  ['one that comes with the app', catalogProgressionItems()[0], false],
])('knows whether %s is missing', async (_, progression, missing) => {
  if (!progression) throw new Error('no progressions')
  const { result } = await renderHook(() => useProgressionDraft(progression), { wrapper })
  await expect.poll(() => result.current.load.state).toBe('ready')
  expect(result.current.missing).toBe(missing)
})

async function draftThatFailsOnce(answers: Partial<ContentEditingPort> = {}) {
  const sent = vi.fn<ContentEditingPort['saveDraft']>(EMPTY_CONTENT_EDITING.saveDraft)
  sent.mockResolvedValueOnce({ ok: false, reason: 'offline' })
  const publish = vi.fn<ContentEditingPort['publish']>(EMPTY_CONTENT_EDITING.publish)
  const editing = { ...EMPTY_CONTENT_EDITING, saveDraft: sent, publish, ...answers }
  const progression = catalogProgressionItems()[0]
  if (!progression) throw new Error('no progressions')
  const open = () =>
    renderHook(() => useProgressionDraft(progression), {
      wrapper: ({ children }: { children: ReactNode }) => (
        <ContentEditingProvider editing={editing}>{children}</ContentEditingProvider>
      ),
    })
  const { result, act, unmount } = await open()
  await expect.poll(() => result.current.load.state).toBe('ready')
  const changed = { ...progression, major: 'I V I' }
  await act(() => result.current.save(changed))
  await expect.poll(() => result.current.saved, { timeout: 3000 }).toBe('offline')
  return { result, act, unmount, open, changed, sent, publish }
}

it('saves a change made offline as soon as the connection is back', async () => {
  const { result, sent } = await draftThatFailsOnce()
  window.dispatchEvent(new Event('online'))
  await expect.poll(() => result.current.saved).toBe('saved')
  expect(sent).toHaveBeenCalledTimes(2)
})

it('still saves what was typed when it could not be discarded offline', async () => {
  const { result, act, sent, changed } = await draftThatFailsOnce({
    discardDraft: () => Promise.resolve({ ok: false, reason: 'offline' }),
  })
  await act(async () => void (await result.current.discard()))
  window.dispatchEvent(new Event('online'))
  await expect.poll(() => result.current.saved).toBe('saved')
  expect(sent.mock.lastCall?.[2].body).toEqual(changed)
})

it('sends a change that was not saved before it publishes', async () => {
  const { result, act, sent, publish } = await draftThatFailsOnce()
  await act(async () => void (await result.current.publish()))
  expect(sent).toHaveBeenCalledTimes(2)
  expect(publish).toHaveBeenCalledOnce()
})

it('keeps a change that could not be sent when its page closed, and sends it later', async () => {
  const { unmount, sent } = await draftThatFailsOnce()
  sent.mockResolvedValueOnce({ ok: false, reason: 'offline' })
  await unmount()
  await expect.poll(() => sent.mock.calls.length).toBe(2)
  window.dispatchEvent(new Event('online'))
  await expect.poll(() => sent.mock.calls.length).toBe(3)
  expect(sent.mock.calls[2]?.[2].body).toEqual(sent.mock.calls[0]?.[2].body)
})

it('opens on the change that is still waiting to be sent', async () => {
  const { unmount, open, changed, sent } = await draftThatFailsOnce()
  sent.mockResolvedValueOnce({ ok: false, reason: 'offline' })
  await unmount()
  await expect.poll(() => sent.mock.calls.length).toBe(2)
  const { result } = await open()
  await expect.poll(() => result.current.load).toMatchObject({ state: 'ready', value: changed })
  expect(result.current.saved).toBe('offline')
  window.dispatchEvent(new Event('online'))
  await expect.poll(() => result.current.saved).toBe('saved')
  expect(sent).toHaveBeenCalledTimes(3)
})

const reloading = () => {
  const event = new Event('beforeunload', { cancelable: true })
  window.dispatchEvent(event)
  return event.defaultPrevented
}

it('sends a change at once when the page is left, and asks to stay until it is saved', async () => {
  const { result, act, sent, changed } = await draftThatFailsOnce()
  window.dispatchEvent(new Event('online'))
  await expect.poll(() => result.current.saved).toBe('saved')
  expect(reloading()).toBe(false)
  await act(() => result.current.save({ ...changed, major: 'I IV I' }))
  await act(() => expect(reloading()).toBe(true))
  expect(sent).toHaveBeenCalledTimes(3)
  await expect.poll(() => result.current.saved).toBe('saved')
  expect(reloading()).toBe(false)
})

it('has nothing to publish once a change is taken back to what is published', async () => {
  const progression = catalogProgressionItems()[0]
  if (!progression) throw new Error('no progressions')
  const discardDraft = vi.fn<ContentEditingPort['discardDraft']>(EMPTY_CONTENT_EDITING.discardDraft)
  const editing = {
    ...EMPTY_CONTENT_EDITING,
    published: () => Promise.resolve({ ok: true, value: progression } as const),
    discardDraft,
  }
  const { result, act } = await renderHook(() => useProgressionDraft(progression), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <ContentEditingProvider editing={editing}>{children}</ContentEditingProvider>
    ),
  })
  await expect.poll(() => result.current.load.state).toBe('ready')
  if (result.current.load.state !== 'ready') throw new Error('not loaded')
  const published = result.current.load.value
  await act(() => result.current.save({ ...published, major: 'I V I' }))
  await expect.poll(() => result.current.drafted, { timeout: 3000 }).toBe(true)
  await act(() => result.current.save({ ...published }))
  await expect.poll(() => result.current.drafted, { timeout: 3000 }).toBe(false)
  expect(discardDraft).toHaveBeenCalledOnce()
})

it('says the published text could not be read instead of opening what came with the app', async () => {
  const progression = catalogProgressionItems()[0]
  if (!progression) throw new Error('no progressions')
  const editing: ContentEditingPort = {
    ...EMPTY_CONTENT_EDITING,
    published: () => Promise.resolve({ ok: false, reason: 'offline' }),
  }
  const { result } = await renderHook(() => useProgressionDraft(progression), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <ContentEditingProvider editing={editing}>{children}</ContentEditingProvider>
    ),
  })
  await expect.poll(() => result.current.load).toEqual({ state: 'failed', reason: 'offline' })
})

it('holds what was written last until the draft is opened again', async () => {
  const { result, act, changed } = await draftThatFailsOnce()
  expect(result.current.value).toEqual(changed)
  await act(() => result.current.reopen())
  await expect.poll(() => result.current.value).toEqual(catalogProgressionItems()[0])
})

it.each(['publish', 'discard'] as const)(
  'waits for a change that is being sent before it goes on to %s',
  async (act) => {
    const progression = catalogProgressionItems()[0]
    if (!progression) throw new Error('no progressions')
    let arrived = () => {}
    const arriving = new Promise<void>((resolve) => (arrived = resolve))
    const order: string[] = []
    const editing: ContentEditingPort = {
      ...EMPTY_CONTENT_EDITING,
      saveDraft: async () => {
        order.push('sending')
        await arriving
        order.push('saved')
        return { ok: true, value: undefined }
      },
      publish: async (...asked) => {
        order.push('publish')
        return EMPTY_CONTENT_EDITING.publish(...asked)
      },
      discardDraft: async (kind, id) => {
        order.push('discard')
        return EMPTY_CONTENT_EDITING.discardDraft(kind, id)
      },
    }
    const draft = await renderHook(() => useProgressionDraft(progression), {
      wrapper: ({ children }: { children: ReactNode }) => (
        <ContentEditingProvider editing={editing}>{children}</ContentEditingProvider>
      ),
    })
    await expect.poll(() => draft.result.current.load.state).toBe('ready')
    await draft.act(() => draft.result.current.save({ ...progression, major: 'I V I' }))
    await expect.poll(() => order, { timeout: 3000 }).toEqual(['sending'])
    await draft.act(async () => {
      const done = draft.result.current[act]()
      await new Promise((resolve) => window.setTimeout(resolve, 50))
      arrived()
      await done
    })
    expect(order).toEqual(['sending', 'saved', act])
    expect(draft.result.current.drafted).toBe(false)
  },
)

function savesHeld() {
  const answers: ((result: NetResult<void>) => void)[] = []
  const sent: unknown[] = []
  const published: unknown[] = []
  const publishing: (() => void)[] = []
  const editing: ContentEditingPort = {
    ...EMPTY_CONTENT_EDITING,
    saveDraft: (_, __, { body }) => {
      sent.push(body)
      return new Promise((answer) => answers.push(answer))
    },
    publish: async () => {
      published.push(sent.at(-1))
      await new Promise<void>((resolve) => publishing.push(resolve))
      return { ok: true, value: '1' }
    },
  }
  return {
    editing,
    sent,
    published,
    publishing,
    answer: (result: NetResult<void>) => answers.shift()?.(result),
  }
}

const SAVED = { ok: true, value: undefined } as const
const OFFLINE = { ok: false, reason: 'offline' } as const

async function editingWith(editing: ContentEditingPort) {
  const progression = catalogProgressionItems()[0]
  if (!progression) throw new Error('no progressions')
  const draft = await renderHook(() => useProgressionDraft(progression), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <ContentEditingProvider editing={editing}>{children}</ContentEditingProvider>
    ),
  })
  await expect.poll(() => draft.result.current.load.state).toBe('ready')
  const type = (major: string) =>
    draft.act(() => draft.result.current.save({ ...progression, major }))
  return { ...draft, type }
}

const first = expect.objectContaining({ major: 'I V I' })
const second = expect.objectContaining({ major: 'I IV I' })

it('sends one save at a time, and never an older one after a newer', async () => {
  const { editing, sent, published, publishing, answer } = savesHeld()
  const { result, act, type } = await editingWith(editing)
  await type('I V I')
  await expect.poll(() => sent, { timeout: 3000 }).toEqual([first])
  await type('I IV I')
  await act(async () => {
    const done = result.current.publish()
    answer(OFFLINE)
    await expect.poll(() => sent).toEqual([first, second])
    answer(SAVED)
    await expect.poll(() => published).toEqual([second])
    publishing[0]?.()
    await done
  })
  expect(sent).toHaveLength(2)
})

it('keeps what is typed while it publishes, and saves it afterwards', async () => {
  const { editing, sent, publishing, answer } = savesHeld()
  const { result, act, type } = await editingWith(editing)
  await type('I V I')
  const done = result.current.publish()
  await expect.poll(() => sent).toEqual([first])
  await act(async () => answer(SAVED))
  await expect.poll(() => publishing.length).toBe(1)
  await type('I IV I')
  await act(() => new Promise((resolve) => window.setTimeout(resolve, 1200)))
  expect(sent).toHaveLength(1)
  await act(async () => {
    publishing[0]?.()
    await done
  })
  await expect.poll(() => sent).toEqual([first, second])
  await act(async () => answer(SAVED))
  await expect.poll(() => result.current.drafted).toBe(true)
})

it('keeps a save that was under way when its page closed, if it fails', async () => {
  const { editing, sent, answer } = savesHeld()
  const { unmount, type } = await editingWith(editing)
  await type('I V I')
  await expect.poll(() => sent, { timeout: 3000 }).toHaveLength(1)
  await unmount()
  answer(OFFLINE)
  await expect.poll(() => sent).toHaveLength(2)
  answer(OFFLINE)
  const { result } = await editingWith(editing)
  expect(result.current.value).toEqual(first)
})

it('says a draft was changed elsewhere, and keeps either one', async () => {
  const theirs = { ...catalogProgressionItems()[0], major: 'I IV I' }
  const server: { draft: ContentDraft | null } = { draft: null }
  const editing: ContentEditingPort = {
    ...EMPTY_CONTENT_EDITING,
    draft: async () => ({ ok: true, value: server.draft }),
    saveDraft: async (_, __, draft, after) => {
      if (server.draft && !after.includes(server.draft.updatedAt))
        return { ok: false, reason: 'refused', code: DRAFT_CHANGED }
      server.draft = draft
      return SAVED
    },
  }
  const { result, act, type } = await editingWith(editing)
  server.draft = { body: theirs, meta: {}, updatedAt: 'theirs' }
  await type('I V I')
  await expect.poll(() => result.current.saved, { timeout: 3000 }).toBe('changed')
  expect(server.draft?.body).toEqual(theirs)
  await act(() => result.current.keepMine())
  expect(result.current.saved).toBe('saved')
  expect(server.draft?.body).toEqual(first)
})
