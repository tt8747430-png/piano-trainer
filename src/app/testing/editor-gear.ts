import { screen, within } from '@testing-library/react'
import type { UserEvent } from '@testing-library/user-event'

export async function openGear(user: UserEvent, ...rows: readonly RegExp[]): Promise<HTMLElement> {
  await user.click(await screen.findByRole('button', { name: 'Score settings' }))
  for (const row of rows)
    await user.click(
      await within(await screen.findByRole('dialog')).findByRole('button', { name: row }),
    )
  return screen.findByRole('dialog')
}

export async function recordTake(user: UserEvent): Promise<void> {
  const [band] = await screen.findAllByRole('group', { name: 'What the caret is on' })
  if (!band) throw new Error('the note band')
  await user.click(within(band).getByRole('button', { name: 'Record a take' }))
}
