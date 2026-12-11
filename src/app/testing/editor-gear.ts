import { screen, within } from '@testing-library/react'
import type { UserEvent } from '@testing-library/user-event'

export async function openMenu(user: UserEvent, ...rows: readonly RegExp[]): Promise<HTMLElement> {
  await user.click(await screen.findByRole('button', { name: 'Menu' }))
  for (const row of rows)
    await user.click(
      await within(await screen.findByRole('dialog')).findByRole('button', { name: row }),
    )
  return screen.findByRole('dialog')
}

export async function recordTake(user: UserEvent): Promise<void> {
  const midi = await openMenu(user, /^MIDI keyboard/)
  await user.click(within(midi).getByRole('button', { name: 'Record' }))
}
