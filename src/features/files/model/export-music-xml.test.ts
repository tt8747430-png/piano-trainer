import { describe, expect, it } from 'vitest'
import { focusFlow, renameFlow, splitFlow, type PieceMusic } from '@/entities/piece'
import { readMusicXml } from '@/shared/lib/musicxml'
import { scoreFiles, type ScoreFileNames } from './export-music-xml'

const names: ScoreFileNames = {
  title: 'Suite',
  credits: { composer: 'Traditional' },
  headingsOf: ({ lines }) => lines.map((line) => /\{(\w+)\}/.exec(line)?.[1] ?? ''),
  staffNames: [],
  piano: 'Piano',
}

const SUITE: PieceMusic = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C', '{chorus} G', '{bridge} F', '{verse} C'],
  staves: [{ notes: 'C5/4 | G4/4 | A4/4 | C5/4' }],
}

const written = async (music: PieceMusic) =>
  (await scoreFiles(music, names)).map(({ data }) => new TextDecoder().decode(data))

describe('the score files of a song', () => {
  it('keeps the title of a song’s only movement', async () => {
    const [xml = ''] = await written(renameFlow(SUITE, 'f1', 'Allegro'))
    expect(readMusicXml(xml)).toMatchObject({ title: 'Suite', movement: 'Allegro' })
  })

  it.each(['f1', 'f2'])(
    'heads each movement with its own sections, %s being open',
    async (open) => {
      const [first = '', second = ''] = await written(focusFlow(splitFlow(SUITE, 2), open))
      const marks = (xml: string) => [...xml.matchAll(/<rehearsal[^>]*>([^<]+)/g)].map(([, m]) => m)
      expect([marks(first), marks(second)]).toEqual([
        ['verse', 'chorus'],
        ['bridge', 'verse'],
      ])
    },
  )

  it.each(['f1', 'f2'])('credits each movement with its own names, %s being open', async (open) => {
    const split = focusFlow(splitFlow(SUITE, 2), 'f2')
    const both = focusFlow(
      { ...split, header: { composer: 'Vivaldi', opus: 'RV 2', copyright: 'Public domain' } },
      open,
    )
    const [first = '', second = ''] = await written(both)
    expect(first).toContain('Traditional')
    expect(first).not.toMatch(/Vivaldi|RV 2|Public domain/)
    expect(second).toMatch(/Vivaldi/)
    expect(second).toContain('<work-number>RV 2</work-number>')
    expect(second).toContain('Public domain')
    expect(second).not.toContain('Traditional')
  })
})
