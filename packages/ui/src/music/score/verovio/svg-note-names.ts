import type { NoteSpeller } from '@piano/music'
import type { Score } from '@piano/music/notation'
import { elementsIn } from '../../../lib/elements'
import { svgElement } from './svg-namespace'
import { noteheadOf } from './svg-notehead'
import { writtenNotes } from './written-notes'

const SPACE = 180
const RADIUS = 96

const sizeOf = (name: string) => SPACE * (name.length > 2 ? 0.42 : name.length > 1 ? 0.62 : 0.8)

export function markPitchClasses(svg: SVGSVGElement, score: Score) {
  const classes = new Map(writtenNotes(score).map(({ id, written }) => [id, written.midi % 12]))
  for (const note of elementsIn(svg, 'g.note[id^="n-"]', SVGGElement)) {
    const pitchClass = classes.get(note.id)
    if (pitchClass !== undefined) note.setAttribute('data-pc', String(pitchClass))
  }
}

export function nameHeads(svg: SVGSVGElement, score: Score, spell: NoteSpeller) {
  const names = new Map(writtenNotes(score).map(({ id, written }) => [id, spell(written.spelled)]))
  const { ownerDocument } = svg
  for (const note of elementsIn(svg, 'g.note[id^="n-"]', SVGGElement)) {
    const name = names.get(note.id)
    const found = noteheadOf(note)
    if (!name || !found) continue
    const { head, x, y, open, size } = found
    head.setAttribute('visibility', 'hidden')
    const text = svgElement(ownerDocument, 'text', {
      x,
      y: y + SPACE * 0.04 * size,
      'font-size': sizeOf(name) * size,
    })
    text.textContent = name
    const named = svgElement(ownerDocument, 'g', { class: open ? 'note-name open' : 'note-name' })
    named.append(svgElement(ownerDocument, 'circle', { cx: x, cy: y, r: RADIUS * size }), text)
    head.after(named)
    head.parentElement?.classList.add('has-name')
  }
}
