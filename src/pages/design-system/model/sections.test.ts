import { describe, expect, it } from 'vitest'
import parts from 'virtual:kit-options'
import { sectionsOf } from './sections'

const typeOf = (component: string, option: string) =>
  parts[component]?.options.find(({ name }) => name === option)?.type

describe('the option tables', () => {
  it.each([
    ['Row', 'title', 'ReactNode'],
    ['Row', 'lead', 'ReactNode'],
    ['Sheet', 'children', 'ReactNode'],
    ['Choice', 'multiple', 'boolean'],
    ['Field', 'holds', "'chart' | 'text' | 'symbols' | 'name' | 'code'"],
  ])('says each kind of value %s takes for %s once', (component, option, type) => {
    expect(typeOf(component, option)).toBe(type)
  })
})

describe('the sections of a component page', () => {
  it('lists related components only where the group holds another one', () => {
    expect(sectionsOf('Dialog')).toContain('related')
    expect(sectionsOf('FilterRow')).not.toContain('related')
  })
})
