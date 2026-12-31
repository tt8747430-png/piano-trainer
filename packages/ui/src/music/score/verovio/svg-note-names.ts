import type { NoteSpeller } from '@piano/music'
import type { Score } from '@piano/music/notation'
import { elementsIn } from '../../../lib/elements'
import { SVG } from './svg-namespace'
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
  const made = (tag: string, attributes: Record<string, string | number>) => {
    const element = svg.ownerDocument.createElementNS(SVG, tag)
    for (const [name, value] of Object.entries(attributes))
      element.setAttribute(name, String(value))
    return element
  }
  for (const note of elementsIn(svg, 'g.note[id^="n-"]', SVGGElement)) {
    const name = names.get(note.id)
    const found = noteheadOf(note)
    if (!name || !found) continue
    const { head, x, y, open } = found
    head.setAttribute('visibility', 'hidden')
    const text = made('text', { x, y: y + SPACE * 0.04, 'font-size': sizeOf(name) })
    text.textContent = name
    const named = made('g', { class: open ? 'note-name open' : 'note-name' })
    named.append(made('circle', { cx: x, cy: y, r: RADIUS }), text)
    head.after(named)
    head.parentElement?.classList.add('has-name')
  }
}
