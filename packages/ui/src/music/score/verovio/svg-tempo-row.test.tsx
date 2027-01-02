import { describe, expect, it } from 'vitest'
import '@/styles/index.css'
import { pageTextOf, textFamily } from '@piano/music/notation'
import { numbers } from './svg-glyphs'
import { lettersIn } from './svg-letters'
import { raiseTemposOverChords, raiseTemposToLine } from './svg-tempo-row'
import { crotchets, music, printed } from './testing/sample-score'
import { engraveMei } from './toolkit'

const FAMILY = 'Georgia, serif'

const mei = (chords: string) =>
  `<?xml version="1.0"?><mei xmlns="http://www.music-encoding.org/ns/mei" meiversion="5.0"><music><body><mdiv><score><scoreDef meter.count="4" meter.unit="4"><staffGrp><staffDef n="1" lines="5" clef.shape="G" clef.line="2"/></staffGrp></scoreDef><section><measure n="1"><staff n="1"><layer n="1"><note pname="c" oct="5" dur="1"/></layer></staff>${chords}<tempo staff="1" tstamp="1" place="above" vo="6vu">Lento</tempo></measure></section></score></mdiv></body></music></mei>`

const CHORD = '<harm xml:id="harm-0" staff="1" tstamp="1">Cmaj7</harm>'

async function drawn(chords: string) {
  const [svg = ''] = await engraveMei(mei(chords), { scale: 1 })
  const sheet = document.createElement('div')
  sheet.innerHTML = svg
  const element = sheet.querySelector('svg')
  const lettersOf = element && lettersIn(element, FAMILY)
  if (!lettersOf) throw new Error('no svg')
  raiseTemposOverChords(element, FAMILY)
  const at = (selector: string) => {
    const mark = element.querySelector(selector)
    return mark ? lettersOf(mark) : null
  }
  return { element, tempo: at('g.tempo'), chord: at('g.harm') }
}

describe('a tempo change over the chord symbols, as Dorico places it', () => {
  it('stands clear above the row of chord symbols', async () => {
    const { tempo, chord } = await drawn(CHORD)
    expect(tempo?.bottom).toBeLessThan(chord?.top ?? 0)
  })

  it('stands clear above the chords for a capo over the chord symbols', async () => {
    const capo = { symbol: 'G', place: 'above' as const }
    const score = music(
      1,
      crotchets(1),
      { chords: [{ startTick: 0, symbol: 'B♭', capo }] },
      () => ({ tempoChanges: [{ tempo: 50, text: 'Lento' }] }),
    )
    const [svg = ''] = await printed(score, { chordSymbols: true })
    const host = document.createElement('div')
    host.innerHTML = svg
    const element = host.querySelector('svg')
    const lettersOf = element && lettersIn(element, textFamily(pageTextOf([]), 'tempo'))
    const line = element?.querySelector('[data-slot="chord-line"]')
    const tempo = element?.querySelector('g.tempo')
    const [baseline = 0] = numbers(line?.getAttribute('y') ?? null)
    const [size = 0] = numbers(line?.querySelector('tspan')?.getAttribute('font-size') ?? null)
    expect(tempo && lettersOf?.(tempo)?.bottom).toBeLessThan(baseline - size / 2)
  })

  it('stays where it is in music without chord symbols', async () => {
    const { element } = await drawn('')
    expect(element.querySelector('g.tempo')?.getAttribute('transform')).toBeNull()
  })

  it('keeps the way it was moved by hand when it rises to the line of the opening tempo', async () => {
    const { element } = await drawn('')
    const tempo = element.querySelector('g.tempo')
    raiseTemposToLine(element, 40)
    const [, risen = 0] = numbers(tempo?.getAttribute('transform') ?? null)
    tempo?.setAttribute('transform', 'translate(90, -180)')
    raiseTemposToLine(element, 40)
    expect(risen).toBeLessThan(0)
    expect(numbers(tempo?.getAttribute('transform') ?? null)).toEqual([90, risen - 180])
  })

  it('comes down to the line of the opening tempo when it was set above it', async () => {
    const { element } = await drawn('')
    raiseTemposToLine(element, 40)
    const [, high = 0] = numbers(element.querySelector('g.tempo')?.getAttribute('transform') ?? '')
    element.querySelector('g.tempo')?.removeAttribute('transform')
    const text = element.querySelector('g.tempo text')
    const [y = 0] = numbers(text?.getAttribute('y') ?? null)
    text?.setAttribute('y', String(y + high - 200))
    raiseTemposToLine(element, 40)
    expect(numbers(element.querySelector('g.tempo')?.getAttribute('transform') ?? null)).toEqual([
      0, 200,
    ])
  })

  it('stands on the line of the opening tempo, each mark after the one before', async () => {
    const heading =
      '<reh xml:id="cl-0-heading-0" staff="1" tstamp="0" place="above"><rend halign="left"><rend fontweight="bold">Part A</rend> Lento</rend></reh>'
    const second = '<tempo staff="1" tstamp="1.5" place="above">Tranquillo</tempo>'
    const { element } = await drawn(`${CHORD}${heading}${second}`)
    const lettersOf = lettersIn(element, FAMILY)
    const row = [...element.querySelectorAll('g.reh, g.tempo')]
      .flatMap((mark) => {
        const [, down = 0] = numbers(mark.getAttribute('transform'))
        const [baseline = 0] = numbers(mark.querySelector('text')?.getAttribute('y') ?? null)
        const box = lettersOf?.(mark)
        return box ? [{ ...box, line: baseline + down }] : []
      })
      .sort((one, other) => one.left - other.left)
    expect(row).toHaveLength(3)
    expect(
      Math.max(...row.map(({ line }) => line)) - Math.min(...row.map(({ line }) => line)),
    ).toBeLessThan(2)
    for (const [at, mark] of row.slice(1).entries())
      expect(mark.left).toBeGreaterThan(row[at]?.right ?? 0)
  })
})
