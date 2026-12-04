import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { keyName, makeSet, sfzRegions } from './lib.mjs'

const [from, source] = process.argv.slice(2)
if (!source || !['salamander', 'splendid'].includes(from)) {
  console.error('usage: node scripts/samples/piano-light.mjs salamander|splendid <folder>')
  process.exit(1)
}

const ROOTS = Array.from({ length: 30 }, (_, index) => 21 + index * 3)
const SHARPS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']

const fromSalamander = () =>
  ROOTS.map((midi) => ({
    midi,
    path: join(source, '44.1khz16bit', `${SHARPS[midi % 12]}${Math.floor(midi / 12) - 1}v10.wav`),
  }))

function fromSplendid() {
  const regions = sfzRegions(readFileSync(join(source, 'Data', 'MF.txt'), 'utf8'))
    .map((region) => ({
      midi: Number(region.pitch_keycenter),
      path: join(source, 'Samples', String(region.sample).replace('$EXT', 'flac')),
    }))
    .filter((region) => Number.isFinite(region.midi))
  const chosen = new Map()
  for (const root of ROOTS) {
    const nearest = regions.toSorted((a, b) => Math.abs(a.midi - root) - Math.abs(b.midi - root))[0]
    if (nearest) chosen.set(nearest.midi, nearest)
  }
  return [...chosen.values()]
}

const SET = {
  salamander: { set: 'Salamander Grand Piano V3', licence: 'CC-BY-3.0' },
  splendid: { set: 'Splendid Grand Piano', licence: 'public-domain' },
}[from]

makeSet('piano-light', {
  instrument: 'piano',
  ...SET,
  layers: [{ name: 'mf', upTo: 1 }],
  bitrate: '96k',
  entries: (from === 'salamander' ? fromSalamander() : fromSplendid()).map(({ midi, path }) => ({
    file: `${keyName(midi)}.m4a`,
    inputs: [{ path, weight: 1 }],
    seconds: 3,
    midi,
    layer: 'mf',
  })),
})
