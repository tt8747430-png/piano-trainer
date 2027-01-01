import { join } from 'node:path'
import { flatName, keyName, makeSet, sourceArgument } from './lib.mjs'

const source = sourceArgument('node scripts/samples/bass-electric.mjs <Growlybass>')

const ROOTS = [28, 30, 33, 36, 39, 42, 45, 48, 51, 54, 57]
const LAYERS = [
  { name: 'p', upTo: 0.6, file: 'p' },
  { name: 'f', upTo: 1, file: 'f' },
]

makeSet('bass-electric', {
  instrument: 'bassElectric',
  set: 'Growlybass',
  licence: 'CC0-1.0',
  layers: LAYERS.map(({ name, upTo }) => ({ name, upTo })),
  bitrate: '96k',
  entries: LAYERS.flatMap((layer) =>
    ROOTS.map((midi) => ({
      file: `${layer.name}/${keyName(midi)}.m4a`,
      inputs: [
        { path: join(source, 'sustain', `${flatName(midi, 0)}_${layer.file}_rr1.wav`), weight: 1 },
      ],
      seconds: 2.5,
      midi,
      layer: layer.name,
    })),
  ),
})
