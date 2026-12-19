import { execFileSync } from 'node:child_process'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { keyName, makeSet, sourceArgument } from './lib.mjs'
import { readSoundFont } from './soundfont.mjs'

const source = sourceArgument('node scripts/samples/organ.mjs <MS Basic.sf3>')
const font = readSoundFont(source)
const work = mkdtempSync(join(tmpdir(), 'organ-'))

const SETS = [
  { folder: 'organ', instrument: 'organ', set: 'MS Basic, Percussive Organ', program: 17 },
  { folder: 'organ-church', instrument: 'churchOrgan', set: 'MS Basic, Church Organ', program: 19 },
]

const PLACES = 1e6
const seconds = (frames, rate) => Math.round((frames / rate) * PLACES) / PLACES

function looped(region, name) {
  const decoded = join(work, `${name}-decoded.wav`)
  const output = join(work, `${name}.wav`)
  font.decode(region, decoded)
  const { loopStart, loopEnd } = region
  execFileSync('ffmpeg', [
    '-hide_banner',
    '-loglevel',
    'error',
    '-y',
    '-i',
    decoded,
    '-filter_complex',
    `[0:a]asplit[a][b];[a]atrim=end_sample=${loopEnd}[head];` +
      `[b]atrim=start_sample=${loopStart}:end_sample=${loopEnd},asetpts=N/SR/TB[cycle];` +
      '[head][cycle]concat=n=2:v=0:a=1',
    output,
  ])
  return {
    path: output,
    seconds: (2 * loopEnd - loopStart) / region.rate,
    loop: { start: seconds(loopStart, region.rate), end: seconds(loopEnd, region.rate) },
  }
}

for (const { folder, instrument, set, program } of SETS)
  makeSet(folder, {
    instrument,
    set,
    licence: 'MIT',
    layers: [{ name: 'normal', upTo: 1 }],
    bitrate: '96k',
    entries: font
      .regions(0, program)
      .toSorted((a, b) => a.root - b.root)
      .map((region) => {
        const { path, seconds, loop } = looped(region, `${folder}-${region.root}`)
        return {
          file: `normal/${keyName(region.root)}.m4a`,
          inputs: [{ path, weight: 1 }],
          seconds,
          fade: 0,
          midi: region.root,
          layer: 'normal',
          tune: region.correction,
          loop,
        }
      }),
  })
