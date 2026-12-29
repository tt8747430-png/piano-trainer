import { useState } from 'react'
import { afterEach, describe, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady, i18n } from '@/shared/i18n'
import '@/styles/index.css'
import { StaffList, type StaffRow } from './StaffList'

await allLocalesReady()

const NAMES = ['Voice', 'Violin', 'Cello'] as const

function row(name: string, movable = true): StaffRow {
  return {
    key: name.toLowerCase(),
    name,
    glyph: 'staff',
    movable,
    solo: false,
    shown: true,
    onSolo: () => {},
    onShow: () => {},
    actions: [],
  }
}

function Staves({ saved }: { saved: string[][] }) {
  const [order, setOrder] = useState<readonly string[]>(NAMES)
  const rows = [...order.map((name) => row(name)), row('Piano', false)]
  return (
    <StaffList
      label="Instruments"
      rows={rows}
      onMove={(next) => {
        saved.push(next)
        setOrder(next.map((key) => NAMES.find((name) => name.toLowerCase() === key) ?? key))
      }}
    />
  )
}

function StavesKeyedByPlace() {
  const [order, setOrder] = useState<readonly string[]>(NAMES)
  return (
    <StaffList
      label="Instruments"
      rows={order.map((name, place) => ({ ...row(name), key: `staff${place}` }))}
      onMove={(next) => setOrder(next.map((key) => order[Number(key.slice(5))] ?? key))}
    />
  )
}

function shownOrder() {
  return page
    .getByRole('list', { name: 'Instruments' })
    .getByRole('listitem')
    .elements()
    .map((item) => item.querySelector('.truncate')?.textContent)
}

function announced() {
  return document.querySelector('[role="status"][aria-live]')?.textContent ?? ''
}

const SORTABLE_SETTLES_MS = 100

async function press(key: string) {
  await userEvent.keyboard(key)
  await new Promise((done) => setTimeout(done, SORTABLE_SETTLES_MS))
}

afterEach(async () => {
  await i18n.changeLanguage('en')
})

describe('StaffList', () => {
  it('shows no handle where only one staff could move', async () => {
    render(
      <StaffList
        label="Instruments"
        rows={[row('Voice'), row('Piano', false)]}
        onMove={() => {}}
      />,
    )
    await expect.element(page.getByText('Voice', { exact: true })).toBeVisible()
    expect(page.getByRole('button', { name: /^Move/ }).query()).toBeNull()
  })

  it('moves a staff with the keyboard and saves the new order', async () => {
    const saved: string[][] = []
    render(<Staves saved={saved} />)
    const handle = page.getByRole('button', { name: 'Move Voice' })
    await expect.element(handle).toHaveAttribute('aria-roledescription', 'sortable')
    handle.element().focus()

    await press('[Space]')
    await expect.poll(announced).toBe('Picked up Voice.')
    await press('[ArrowDown]')
    await press('[ArrowDown]')
    await expect.element(handle).toHaveFocus()
    await press('[Space]')

    await expect.poll(shownOrder).toEqual(['Violin', 'Cello', 'Voice', 'Piano'])
    expect(saved).toEqual([['violin', 'cello', 'voice']])
    await expect.poll(announced).toBe('Voice put down at place 3 of 3.')
  })

  it('shows the new order when a row takes the key of its new place', async () => {
    render(<StavesKeyedByPlace />)
    const handle = page.getByRole('button', { name: 'Move Voice' })
    await expect.element(handle).toBeInTheDocument()
    handle.element().focus()
    await press('[Space]')
    await press('[ArrowDown]')
    await press('[Space]')
    await expect.poll(shownOrder).toEqual(['Violin', 'Voice', 'Cello'])
  })

  it('leaves the order when the drag is cancelled with Escape', async () => {
    const saved: string[][] = []
    render(<Staves saved={saved} />)
    const handle = page.getByRole('button', { name: 'Move Voice' })
    await expect.element(handle).toBeInTheDocument()
    handle.element().focus()

    await press('[Space]')
    await press('[ArrowDown]')
    await expect.poll(announced).toBe('Voice is at place 2 of 3.')
    await press('[Escape]')

    await expect.poll(announced).toBe('Voice put back.')
    await expect.poll(shownOrder).toEqual(['Voice', 'Violin', 'Cello', 'Piano'])
    expect(saved).toEqual([])
  })

  it('announces the drag in Russian', async () => {
    await i18n.changeLanguage('ru')
    const saved: string[][] = []
    render(<Staves saved={saved} />)
    const handle = page.getByRole('button', { name: 'Переместить: Voice' })
    await expect.element(handle).toHaveAttribute('aria-roledescription', 'перетаскиваемый элемент')
    handle.element().focus()

    await press('[Enter]')
    await expect.poll(announced).toBe('Поднято: Voice.')
    await press('[ArrowDown]')
    await press('[Enter]')

    await expect.poll(announced).toBe('Voice: теперь на\u00a0месте 2 из\u00a03.')
    expect(saved).toEqual([['violin', 'voice', 'cello']])
  })
})
