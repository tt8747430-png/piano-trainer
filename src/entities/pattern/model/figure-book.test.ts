import { describe, expect, it } from 'vitest'
import { parseFigure } from '@/shared/lib/arrangement'
import { figureBook, isLeftFigureId, isRightFigureId } from './figure-book'

describe('figureBook', () => {
  it('groups each hand in the groups’ order, the figures in their order', () => {
    expect(figureBook().rh.groups).toMatchObject([
      { id: 'chords', name: { en: 'Chords' }, figures: ['x1', 'r1', 'b1', 'r3', 'r2'] },
      { id: 'broken', figures: ['r4', 'r4b'] },
      { id: 'tune', figures: ['mel', 'melE'] },
    ])
    expect(figureBook().lh.ids).toStrictEqual(['r', 'o', 'h', 'fig', 'alt', 'str'])
  })

  it('reads the events as written, triplets and variants included', () => {
    expect(figureBook().rh.get('r2').figure).toStrictEqual({
      kind: 'events',
      events: parseFigure('4/4 C,12/4 C'),
      inThree: parseFigure('4/4 C,8/4 C'),
    })
  })

  it('gives a tune figure the figures it names', () => {
    const { rh } = figureBook()
    expect(rh.get('melE').figure).toStrictEqual({
      kind: 'tune',
      use: 'ends',
      between: rh.get('r4b').figure,
      withoutTune: rh.get('r4').figure,
    })
  })

  it('plays the default figures of each hand where there is no tune', () => {
    const { rh, lh, withoutTune } = figureBook()
    expect(withoutTune()).toStrictEqual({
      id: 'r4',
      rh: rh.get('r4').figure,
      lh: lh.get('fig').figure,
    })
  })

  it('knows the figures of each hand and refuses any other', () => {
    expect([isRightFigureId('mel'), isRightFigureId('o'), isRightFigureId(3)]).toStrictEqual([
      true,
      false,
      false,
    ])
    expect([isLeftFigureId('o'), isLeftFigureId('mel')]).toStrictEqual([true, false])
    expect(() => figureBook().rh.get('b9')).toThrow('Figure rh-b9 is not in the content')
  })
})
