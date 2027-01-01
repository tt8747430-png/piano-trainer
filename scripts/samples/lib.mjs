import { execFileSync } from 'node:child_process'
import { mkdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

export const SAMPLES = fileURLToPath(new URL('../../public/samples/', import.meta.url))

export function sourceArgument(usage) {
  const source = process.argv[2]
  if (!source) {
    console.error(`usage: ${usage}`)
    process.exit(1)
  }
  return source
}

const FADE = 0.06

export function duration(path) {
  return Number(
    execFileSync('ffprobe', [
      '-v',
      'error',
      '-show_entries',
      'format=duration',
      '-of',
      'csv=p=0',
      path,
    ])
      .toString()
      .trim(),
  )
}

function graph(inputs, { seconds, rate = 1, gainDb = 0, volume = 0, fade = FADE }) {
  const length = Math.min(seconds, Math.min(...inputs.map((input) => duration(input.path))) / rate)
  const mix =
    inputs.length === 1
      ? '[0:a]aformat=channel_layouts=mono'
      : `${inputs.map((_, index) => `[${index}:a]`).join('')}amix=inputs=${inputs.length}:weights=${inputs
          .map((input) => input.weight)
          .join(' ')}:normalize=0,aformat=channel_layouts=mono`
  const tuned = rate === 1 ? '' : `,asetrate=44100*${rate},aresample=44100`
  const faded = fade > 0 ? `,afade=t=out:st=${Math.max(0, length - fade)}:d=${fade}` : ''
  return `${mix},aresample=44100${tuned},atrim=0:${length}${faded},volume=${gainDb + volume}dB`
}

const inputArgs = (inputs) => inputs.flatMap((input) => ['-i', input.path])

export function peakOf(inputs, options) {
  const report = execFileSync(
    'sh',
    [
      '-c',
      'ffmpeg -hide_banner -nostats "$@" 2>&1 >/dev/null',
      'peak',
      ...inputArgs(inputs),
      '-filter_complex',
      `${graph(inputs, options)},volumedetect`,
      '-f',
      'null',
      '-',
    ],
    { encoding: 'utf8' },
  )
  const found = /max_volume: (-?[\d.]+) dB/.exec(report)
  if (!found) throw new Error(`no peak for ${inputs.map((input) => input.path).join(', ')}`)
  return Number(found[1])
}

export function encode(inputs, output, { bitrate, ...options }) {
  mkdirSync(dirname(output), { recursive: true })
  execFileSync(
    'ffmpeg',
    [
      '-hide_banner',
      '-loglevel',
      'error',
      '-y',
      ...inputArgs(inputs),
      '-filter_complex',
      graph(inputs, options),
      '-ac',
      '1',
      '-ar',
      '44100',
      '-c:a',
      'aac',
      '-b:a',
      bitrate,
      '-movflags',
      '+faststart',
      '-map_metadata',
      '-1',
      output,
    ],
    { stdio: 'inherit' },
  )
  return statSync(output).size
}

export function makeSet(folder, { instrument, set, licence, layers, bitrate, entries }) {
  const dir = join(SAMPLES, folder)
  rmSync(dir, { recursive: true, force: true })
  const loudest = Math.max(...entries.map((entry) => peakOf(entry.inputs, entry)))
  const gainDb = -1 - loudest
  const samples = entries.map((entry) => {
    const bytes = encode(entry.inputs, join(dir, entry.file), { ...entry, bitrate, gainDb })
    const { file, midi, voice, layer, tune, loop } = entry
    return {
      file,
      ...(midi === undefined ? {} : { midi }),
      ...(voice === undefined ? {} : { voice }),
      layer,
      bytes,
      ...(tune ? { tune } : {}),
      ...(loop ? { loop } : {}),
    }
  })
  writeFileSync(
    join(dir, 'manifest.json'),
    `${JSON.stringify({ instrument, set, licence, layers, samples }, null, 2)}\n`,
  )
  const total = samples.reduce((sum, sample) => sum + sample.bytes, 0)
  console.log(
    `${folder}: ${samples.length} files, ${(total / 1e6).toFixed(2)} MB, gain ${gainDb.toFixed(1)} dB`,
  )
  return dir
}

const SHARPS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
export const sharpName = (midi) => `${SHARPS[midi % 12]}${Math.floor(midi / 12) - 1}`

const FLATS = ['c', 'db', 'd', 'eb', 'e', 'f', 'gb', 'g', 'ab', 'a', 'bb', 'b']
export const flatName = (midi, lowest = -1) =>
  `${FLATS[midi % 12]}${Math.floor(midi / 12) + lowest}`

export const PIANO_ROOTS = Array.from({ length: 30 }, (_, index) => 21 + index * 3)

export function keyName(midi) {
  const names = ['C', 'Cs', 'D', 'Ds', 'E', 'F', 'Fs', 'G', 'Gs', 'A', 'As', 'B']
  return `${names[midi % 12]}${Math.floor(midi / 12) - 1}`
}

export function sfzRegions(text) {
  const regions = []
  const scopes = { global: {}, master: {}, group: {} }
  let current = null
  const clean = text.replace(/\/\/.*$/gm, '')
  for (const token of clean.split(/(<\w+>)/)) {
    const header = /^<(\w+)>$/.exec(token)
    if (header) {
      const kind = header[1]
      if (kind === 'region') {
        current = { ...scopes.global, ...scopes.master, ...scopes.group }
        regions.push(current)
      } else if (kind in scopes) {
        if (kind === 'global') Object.assign(scopes, { master: {}, group: {} })
        if (kind === 'master') scopes.group = {}
        scopes[kind] = {}
        current = scopes[kind]
      } else current = {}
      continue
    }
    if (!current) continue
    for (const found of token.matchAll(/(\w+)=(.*?)(?=\s+\w+=|\s*$)/gs))
      current[found[1]] = found[2].trim()
  }
  return regions.map((region) => ({
    ...region,
    sample: `${region.default_path ?? ''}${region.sample ?? ''}`.replaceAll('\\', '/'),
  }))
}
