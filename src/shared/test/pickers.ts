import { screen, within } from '@testing-library/react'
import type { UserEvent } from '@testing-library/user-event'
import { spokenName } from './spoken-name'

const escaped = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const named = (label: string) => new RegExp(`^${escaped(label)}: |, ${escaped(label)}$`)

export const picker = (label: string): HTMLElement =>
  screen.getByRole('button', { name: named(label) })

export const pickerValue = (label: string): string => {
  const name = spokenName(picker(label))
  return name.startsWith(`${label}: `)
    ? name.slice(label.length + 2)
    : name.slice(0, -(label.length + 2))
}

export async function pickIn(user: UserEvent, label: string, choice: string): Promise<void> {
  await user.click(await screen.findByRole('button', { name: named(label) }))
  const panel = await screen.findByRole('radiogroup', { name: label })
  await user.click(within(panel).getByRole('radio', { name: choice }))
}

export async function pickKey(user: UserEvent, key: string, label = 'Key'): Promise<void> {
  await user.click(await screen.findByRole('button', { name: named(label) }))
  const minor = key.endsWith(' minor')
  const mode = await screen.findByRole('radio', { name: minor ? 'Minor' : 'Major' })
  if (mode.getAttribute('aria-checked') !== 'true') await user.click(mode)
  if (!screen.queryByRole('group', { name: 'Key' })) return
  const name = escaped(key)
  await user.click(screen.getByRole('button', { name: new RegExp(`^${name} / |/ ${name}$`) }))
}

export async function pickMenu(user: UserEvent, label: string, option: string): Promise<void> {
  await user.click(await screen.findByRole('button', { name: named(label) }))
  const list = await screen.findByRole('listbox', { name: label })
  await user.click(within(list).getByRole('option', { name: option }))
}

export async function menuOptions(user: UserEvent, label: string): Promise<string[]> {
  await user.click(picker(label))
  const list = await screen.findByRole('listbox', { name: label })
  const names = within(list)
    .getAllByRole('option')
    .map((option) => option.textContent ?? '')
  await user.keyboard('{Escape}')
  return names
}
