import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { say, sayDone, sayWhile, TOAST_MS } from './say'
import { Toaster } from './Toaster'

describe('Toaster', () => {
  it('says what was done, politely, with its action', async () => {
    const user = userEvent.setup()
    const undo = vi.fn()
    render(<Toaster />)
    expect(screen.getByRole('region', { name: 'Notifications' })).toHaveAttribute(
      'aria-live',
      'polite',
    )
    act(() => say('“Silent Night” archived', { label: 'Undo', onClick: undo }))
    expect(await screen.findByText('“Silent Night” archived')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Undo' }))
    expect(undo).toHaveBeenCalledOnce()
  })

  it('spins while it waits, and ends the wait quietly when there is nothing to say', async () => {
    render(<Toaster />)
    act(() => sayWhile('Opening the shared sheet…'))
    const waiting = await screen.findByText('Opening the shared sheet…')
    const toast = waiting.closest('[data-slot="toast"]')
    expect(toast?.querySelector('[data-slot="spinner"]')).not.toBeNull()
    act(() => sayDone())
    await vi.waitFor(() => expect(screen.queryByText('Opening the shared sheet…')).toBeNull())
  })

  it('does not spin over what was done', async () => {
    render(<Toaster />)
    act(() => say('Moved to Hymns'))
    const done = await screen.findByText('Moved to Hymns')
    expect(done.closest('[data-slot="toast"]')?.querySelector('[data-slot="spinner"]')).toBeNull()
  })

  it('has no Close: it goes by itself or by a swipe', async () => {
    render(<Toaster />)
    act(() => say('Moved to Hymns'))
    await screen.findByText('Moved to Hymns')
    expect(screen.queryByRole('button')).toBeNull()
  })

  it('takes an Undo once: it closes the toast it stood on', async () => {
    const user = userEvent.setup()
    const undo = vi.fn()
    render(<Toaster />)
    act(() => say('“Hymns” archived with its songs', { label: 'Undo', onClick: undo }))
    await user.click(await screen.findByRole('button', { name: 'Undo' }))
    expect(undo).toHaveBeenCalledOnce()
    await vi.waitFor(() => expect(screen.queryByText('“Hymns” archived with its songs')).toBeNull())
  })

  it('says one thing at a time: a new toast takes the place of the one before', async () => {
    const first = vi.fn()
    render(<Toaster />)
    act(() => say('Moved to Hymns', { label: 'Undo', onClick: first }))
    await screen.findByText('Moved to Hymns')
    act(() => say('Moved to Home'))
    await screen.findByText('Moved to Home')
    await vi.waitFor(() => expect(screen.queryByText('Moved to Hymns')).toBeNull())
    expect(screen.queryByRole('button', { name: 'Undo' })).toBeNull()
  })

  it('goes by itself after its time, its Undo with it', async () => {
    vi.useFakeTimers()
    try {
      render(<Toaster />)
      act(() => say('Moved to Hymns', { label: 'Undo', onClick: vi.fn() }))
      expect(screen.getByText('Moved to Hymns')).toBeInTheDocument()
      await act(async () => {
        await vi.advanceTimersByTimeAsync(TOAST_MS + 1000)
      })
      expect(screen.queryByText('Moved to Hymns')).toBeNull()
      expect(screen.queryByRole('button', { name: 'Undo' })).toBeNull()
    } finally {
      vi.useRealTimers()
    }
  })
})
