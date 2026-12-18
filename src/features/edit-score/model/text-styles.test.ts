import { describe, expect, it } from 'vitest'
import { readDraft, writeDraft, type PieceMusic } from '@/entities/piece'
import { TICKS_PER_BEAT } from '@/shared/lib/music'
import { createEditorStore } from './store'

const MUSIC: PieceMusic = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C'],
  staves: [{ notes: 'C5/1[txt:softly] D5/1 E5/2' }],
  styles: { paragraph: [{ id: 'paragraph.boxed', name: 'Boxed', border: true }] },
}

const opened = () => {
  const store = createEditorStore(readDraft(MUSIC), () => undefined)
  store.setState({
    layer: 'staff0',
    selection: {
      anchor: { from: 0, to: 1 },
      head: { from: 0, to: TICKS_PER_BEAT },
    },
  })
  return store
}

const written = (store: ReturnType<typeof opened>) => writeDraft(store.getState().draft)

describe('text styles in the editor', () => {
  it('turns bold and italic on and off as one character style on the whole text', () => {
    const store = opened()
    store.dispatch({ type: 'characterFlag', flag: 'bold' })
    store.dispatch({ type: 'characterFlag', flag: 'italic' })
    expect(written(store).staves?.[0]?.notes).toBe(
      'C5/1[txt:softly,tchar:character.bold-italic] D5/1 E5/2',
    )
    store.dispatch({ type: 'characterFlag', flag: 'bold' })
    store.dispatch({ type: 'characterFlag', flag: 'italic' })
    expect(written(store).staves?.[0]?.notes).toBe('C5/1[txt:softly] D5/1 E5/2')
  })

  it('gives the text a paragraph style, keeps the song’s own styles, and Default Text clears it', () => {
    const store = opened()
    store.dispatch({ type: 'paragraphStyle', style: 'paragraph.boxed' })
    expect(written(store).staves?.[0]?.notes).toBe(
      'C5/1[txt:softly,tpara:paragraph.boxed] D5/1 E5/2',
    )
    expect(written(store).styles).toEqual(MUSIC.styles)
    store.dispatch({ type: 'paragraphStyle', style: 'paragraph.defaulttext' })
    expect(written(store).staves?.[0]?.notes).toBe('C5/1[txt:softly] D5/1 E5/2')
  })
})
