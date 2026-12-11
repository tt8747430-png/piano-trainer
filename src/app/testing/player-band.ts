import { screen, within } from '@testing-library/react'
import type { UserEvent } from '@testing-library/user-event'

export async function openBandPage(user: UserEvent, button: string): Promise<HTMLElement> {
  await user.click(await screen.findByRole('button', { name: button }))
  return screen.findByRole('dialog', { name: button })
}

export async function openMenu(user: UserEvent): Promise<HTMLElement> {
  await user.click(await screen.findByRole('button', { name: 'Menu' }))
  return screen.findByRole('dialog')
}

export async function openMenuPage(user: UserEvent, row: RegExp): Promise<HTMLElement> {
  const menu = await openMenu(user)
  await user.click(within(menu).getByRole('button', { name: row }))
  return screen.findByRole('dialog')
}

export async function choose(
  user: UserEvent,
  place: HTMLElement,
  label: string,
  option: string | RegExp,
): Promise<void> {
  await user.click(within(place).getByRole('combobox', { name: label }))
  await user.click(await screen.findByRole('option', { name: option }))
}
