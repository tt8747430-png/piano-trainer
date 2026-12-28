import {
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  Mesh,
  MeshBasicMaterial,
  SRGBColorSpace,
} from 'three'
import { isBlackKey, midi, type Midi } from '@piano/music'
import { KEY, KEY_TILT, keyX } from './keys'

const KEYS: readonly Midi[] = Array.from({ length: 88 }, (_, i) => midi(21 + i))
const CELL = { width: 96, height: 60, font: 44, most: 90 } as const
const COLUMNS = 10
const ROWS = Math.ceil(KEYS.length / COLUMNS)
const CORNERS = [
  [-1, -1],
  [1, -1],
  [1, 1],
  [-1, 1],
] as const
const TRIANGLES = [0, 3, 1, 1, 3, 2] as const
const ABOVE_KEY = 0.0004
const SPOT = {
  white: { width: KEY.width * 0.92, along: KEY.length - 0.012, y: ABOVE_KEY },
  black: {
    width: KEY.blackWidth * 0.96,
    along: KEY.blackLength - 0.014,
    y: KEY.blackHeight + ABOVE_KEY,
  },
} as const

export interface PrintedNames {
  readonly mesh: Mesh
  print(names: ReadonlyMap<Midi, string>, font: string): void
  set(key: Midi, press: number, ink: Color): void
  dispose(): void
}

export function createPrintedNames(): PrintedNames {
  const canvas = document.createElement('canvas')
  canvas.width = COLUMNS * CELL.width
  canvas.height = ROWS * CELL.height
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 4
  const geometry = new BufferGeometry()
  const places = new BufferAttribute(new Float32Array(KEYS.length * 12), 3)
  geometry.setAttribute('position', places)
  const inks = new BufferAttribute(new Float32Array(KEYS.length * 12), 3)
  geometry.setAttribute('color', inks)
  geometry.setAttribute(
    'uv',
    new BufferAttribute(
      new Float32Array(
        KEYS.flatMap((_, i) =>
          CORNERS.flatMap(([across, down]) => [
            ((i % COLUMNS) + (across + 1) / 2) / COLUMNS,
            1 - (Math.floor(i / COLUMNS) + (down + 1) / 2) / ROWS,
          ]),
        ),
      ),
      2,
    ),
  )
  geometry.setIndex(KEYS.flatMap((_, i) => TRIANGLES.map((corner) => i * 4 + corner)))
  const material = new MeshBasicMaterial({
    map: texture,
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
  })
  const mesh = new Mesh(geometry, material)
  mesh.frustumCulled = false
  const set = (key: Midi, press: number, ink: Color) => {
    const i = key - 21
    const spot = SPOT[isBlackKey(key) ? 'black' : 'white']
    const tilt = KEY_TILT * Math.min(1, Math.max(0, press))
    const tall = (spot.width * CELL.height) / CELL.width
    CORNERS.forEach(([across, down], corner) => {
      const along = spot.along + (down * tall) / 2
      inks.setXYZ(i * 4 + corner, ink.r, ink.g, ink.b)
      places.setXYZ(
        i * 4 + corner,
        keyX(key) + (across * spot.width) / 2,
        spot.y * Math.cos(tilt) - along * Math.sin(tilt),
        along * Math.cos(tilt) + spot.y * Math.sin(tilt) - KEY.length,
      )
    })
    places.needsUpdate = true
    inks.needsUpdate = true
  }
  return {
    mesh,
    set,
    print: (names, font) => {
      const pen = canvas.getContext('2d')
      if (!pen) return
      pen.clearRect(0, 0, canvas.width, canvas.height)
      pen.font = `600 ${CELL.font}px ${font}`
      pen.textAlign = 'center'
      pen.textBaseline = 'middle'
      pen.fillStyle = '#ffffff'
      KEYS.forEach((key, i) => {
        const name = names.get(key)
        if (name === undefined) return
        pen.fillText(
          name,
          ((i % COLUMNS) + 0.5) * CELL.width,
          (Math.floor(i / COLUMNS) + 0.5) * CELL.height,
          CELL.most,
        )
      })
      texture.needsUpdate = true
      mesh.visible = names.size > 0
    },
    dispose: () => {
      geometry.dispose()
      texture.dispose()
      material.dispose()
    },
  }
}
