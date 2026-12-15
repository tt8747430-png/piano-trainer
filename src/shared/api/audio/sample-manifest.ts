import { isRecord } from '@/shared/lib'

export interface SampleLayer {
  readonly name: string
  readonly upTo: number
}

export interface SampleFile {
  readonly file: string
  readonly midi?: number
  readonly voice?: string
  readonly layer: string
  readonly bytes: number
  readonly tune: number
}

export interface SampleManifest {
  readonly instrument: string
  readonly set: string
  readonly licence: string
  readonly layers: readonly SampleLayer[]
  readonly samples: readonly SampleFile[]
}

function layerOf(value: unknown): SampleLayer | null {
  if (!isRecord(value) || typeof value.name !== 'string' || typeof value.upTo !== 'number')
    return null
  return { name: value.name, upTo: value.upTo }
}

function fileOf(value: unknown, layers: ReadonlySet<string>): SampleFile | null {
  if (!isRecord(value)) return null
  const { file, midi, voice, layer, bytes, tune } = value
  if (typeof file !== 'string' || typeof layer !== 'string' || !layers.has(layer)) return null
  if (typeof bytes !== 'number') return null
  if (typeof midi !== 'number' && typeof voice !== 'string') return null
  return {
    file,
    layer,
    bytes,
    tune: typeof tune === 'number' ? tune : 0,
    ...(typeof midi === 'number' ? { midi } : {}),
    ...(typeof voice === 'string' ? { voice } : {}),
  }
}

export function parseManifest(value: unknown): SampleManifest | null {
  if (!isRecord(value)) return null
  const { instrument, set, licence, layers, samples } = value
  if (typeof instrument !== 'string' || typeof set !== 'string' || typeof licence !== 'string')
    return null
  if (!Array.isArray(layers) || !Array.isArray(samples)) return null
  const named = layers.map(layerOf).filter((layer) => layer !== null)
  if (named.length === 0 || named.length !== layers.length) return null
  const names = new Set(named.map((layer) => layer.name))
  const files = samples.map((sample) => fileOf(sample, names)).filter((file) => file !== null)
  if (files.length !== samples.length) return null
  return { instrument, set, licence, layers: named, samples: files }
}

export function layerFor(layers: readonly SampleLayer[], velocity: number): SampleLayer {
  const found = layers.find((layer) => velocity < layer.upTo) ?? layers.at(-1)
  if (!found) throw new Error('A manifest has at least one layer')
  return found
}
