import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { keyName, makeSet, PIANO_ROOTS, sharpName, sourceArgument } from './lib.mjs'

const source = sourceArgument(
  'node scripts/samples/piano.mjs <SalamanderGrandPianoV3_44.1khz16bit>',
)

function tunings(folder) {
  const map = readFileSync(join(folder, 'SalamanderGrandPianoV3Retuned.sfz'), 'utf8')
  const tunes = new Map()
  for (const line of map.split('\n')) {
    const found = /sample=\S*?([A-G]#?\d)v\d+\.wav.*\btune=(-?\d+)/.exec(line)
    if (found) tunes.set(found[1], Number(found[2]))
  }
  return tunes
}

const secondsOf = (midi) => (midi < 48 ? 10 : midi < 72 ? 6 : 3)

const LAYERS = [
  { name: 'p', upTo: 0.35, velocity: 4 },
  { name: 'mp', upTo: 0.6, velocity: 8 },
  { name: 'mf', upTo: 0.85, velocity: 12 },
  { name: 'f', upTo: 1, velocity: 16 },
]

const tunes = tunings(source)
makeSet('piano', {
  instrument: 'piano',
  set: 'Salamander Grand Piano V3',
  licence: 'CC-BY-3.0',
  layers: LAYERS.map(({ name, upTo }) => ({ name, upTo })),
  bitrate: '96k',
  entries: LAYERS.flatMap((layer) =>
    PIANO_ROOTS.map((midi) => ({
      file: `${layer.name}/${keyName(midi)}.m4a`,
      inputs: [
        {
          path: join(source, '44.1khz16bit', `${sharpName(midi)}v${layer.velocity}.wav`),
          weight: 1,
        },
      ],
      seconds: secondsOf(midi),
      midi,
      layer: layer.name,
      tune: tunes.get(sharpName(midi)) ?? 0,
    })),
  ),
})
