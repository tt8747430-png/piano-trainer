import { describe, expect, it } from 'vitest'
import { joinArpeggios } from './arpeggios'

const arpeg = (id: string, staff: number, plist: string, order?: string) =>
  `<arpeg xml:id="${id}" staff="${staff}" plist="#${plist}"${order ? ` order="${order}"` : ''}/>`

describe('an arpeggio through both hands', () => {
  it('joins the arpeggios at one moment on neighbouring staves into one line, as Dorico draws it', () => {
    expect(
      joinArpeggios([
        '<dir/>',
        arpeg('k-rh-0-1-arpeggio', 1, 'c-rh-0-1'),
        arpeg('k-lh-0-1-arpeggio', 2, 'c-lh-0-1'),
      ]),
    ).toEqual(['<dir/>', arpeg('k-rh-0-1-arpeggio', 1, 'c-rh-0-1 #c-lh-0-1')])
  })

  it('joins the arpeggios of two voices on one staff with the other hand’s', () => {
    expect(
      joinArpeggios([
        arpeg('a', 1, 'n-treble-0-1-0', 'up'),
        arpeg('b', 1, 'n-treble-0-2-0', 'up'),
        arpeg('c', 2, 'c-bass-0-1', 'up'),
      ]),
    ).toEqual([arpeg('a', 1, 'n-treble-0-1-0 #n-treble-0-2-0 #c-bass-0-1', 'up')])
  })

  it('keeps apart arpeggios at different moments or rolling different ways', () => {
    const apart = [
      arpeg('a', 1, 'c-rh-0-1', 'up'),
      arpeg('b', 2, 'c-lh-0-1', 'down'),
      arpeg('c', 1, 'c-rh-960-1'),
      arpeg('d', 2, 'c-lh-480-1'),
    ]
    expect(joinArpeggios(apart)).toEqual(apart)
  })

  it('keeps apart arpeggios on staves with another staff between them', () => {
    const apart = [arpeg('a', 1, 'c-staff0-0-1'), arpeg('b', 3, 'c-lh-0-1')]
    expect(joinArpeggios(apart)).toEqual(apart)
  })
})
