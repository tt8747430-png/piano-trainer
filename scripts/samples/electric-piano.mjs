import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { keyName, makeSet, sfzRegions, sourceArgument } from './lib.mjs'

const source = sourceArgument('node scripts/samples/electric-piano.mjs <Wurlitzer EP200 folder>')

const LAYERS = [
  { name: 'mp', upTo: 0.6, lovel: '38' },
  { name: 'f', upTo: 1, lovel: '66' },
]

const regions = sfzRegions(
  readFileSync(join(source, 'Wurlitzer EP200.sfz'), 'utf8').replaceAll('$EXT', 'flac'),
)

makeSet('electric-piano', {
  instrument: 'electricPiano',
  set: 'Wurlitzer EP200',
  licence: 'CC-BY-3.0',
  layers: LAYERS.map(({ name, upTo }) => ({ name, upTo })),
  bitrate: '96k',
  entries: LAYERS.flatMap((layer) =>
    regions
      .filter((region) => region.lovel === layer.lovel)
      .map((region) => {
        const midi = Number(region.pitch_keycenter)
        return {
          file: `${layer.name}/${keyName(midi)}.m4a`,
          inputs: [{ path: join(source, 'Samples', region.sample), weight: 1 }],
          seconds: 3,
          volume: Number(region.volume ?? 0),
          midi,
          layer: layer.name,
          tune: Number(region.tune ?? 0),
        }
      }),
  ),
})
