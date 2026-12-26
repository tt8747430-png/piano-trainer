import { describe, expect, it } from 'vitest'
import { noteColumns } from './staff-taps'

const hit = (columns: ReturnType<typeof noteColumns>, x: number) =>
  columns
    .filter((column) => x >= column.left && x < column.left + column.width)
    .map((column) => column.tick)

describe('the tap areas of the notes on a staff', () => {
  it('give each point to its nearest note alone, however close the notes stand', () => {
    const notes = [59, 74, 89, 103].map((x, i) => ({ tick: i * 120, x }))
    const columns = noteColumns(notes)
    expect(notes.map((note) => hit(columns, note.x))).toEqual([[0], [120], [240], [360]])
  })

  it('reach a full target around a note that stands alone', () => {
    expect(noteColumns([{ tick: 0, x: 100 }])).toEqual([{ tick: 0, left: 78, width: 44 }])
  })
})
