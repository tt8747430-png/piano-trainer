import { afterEach, describe, expect, it } from 'vitest'
import { closestOf, elementIn, elementsIn } from './elements'

const host = document.createElement('div')

afterEach(() => host.replaceChildren())

function drawn() {
  host.innerHTML =
    '<section data-kind="row"><button data-kind="key">C</button><svg data-kind="key"><g></g></svg></section>'
  document.body.append(host)
  return host
}

describe('elementIn', () => {
  it('finds the first match of the kind asked for', () => {
    expect(elementIn(drawn(), '[data-kind="key"]', HTMLButtonElement)?.textContent).toBe('C')
  })

  it('finds nothing when the match is of another kind', () => {
    expect(elementIn(drawn(), 'svg', HTMLElement)).toBeNull()
  })

  it('finds nothing in no root', () => {
    expect(elementIn(null, 'button', HTMLElement)).toBeNull()
  })
})

describe('elementsIn', () => {
  it('keeps only the matches of the kind asked for', () => {
    expect(elementsIn(drawn(), '[data-kind="key"]', SVGSVGElement)).toHaveLength(1)
    expect(elementsIn(drawn(), '[data-kind]', HTMLElement)).toHaveLength(2)
  })

  it('finds none in no root', () => {
    expect(elementsIn(undefined, 'button', HTMLElement)).toEqual([])
  })
})

describe('closestOf', () => {
  it('climbs to the nearest match of the kind asked for', () => {
    const g = elementIn(drawn(), 'g', SVGGElement)
    expect(closestOf(g, '[data-kind]', SVGSVGElement)).toBeInstanceOf(SVGSVGElement)
    expect(closestOf(g, '[data-kind]', HTMLElement)).toBeNull()
  })
})
