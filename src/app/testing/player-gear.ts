import { screen, within } from '@testing-library/react'
import type { UserEvent } from '@testing-library/user-event'

export async function openPlayerGear(
  user: UserEvent,
  ...rows: readonly RegExp[]
): Promise<HTMLElement> {
  await user.click(await screen.findByRole('button', { name: 'Player settings' }))
  for (const row of rows)
    await user.click(
      await within(await screen.findByRole('dialog')).findByRole('button', { name: row }),
    )
  return screen.findByRole('dialog')
}
