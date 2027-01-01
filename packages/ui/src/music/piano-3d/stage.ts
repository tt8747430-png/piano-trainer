import type { Hand, KeyRange, Midi } from '@piano/music'
import {
  Color,
  DirectionalLight,
  HemisphereLight,
  Mesh,
  MeshPhysicalMaterial,
  NeutralToneMapping,
  PCFShadowMap,
  PerspectiveCamera,
  PMREMGenerator,
  Scene,
  SRGBColorSpace,
  TextureLoader,
  Vector3,
  WebGLRenderer,
  type Texture,
} from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { DARK_SCHEME, REDUCED_MOTION } from '../../lib/use-media-query'
import type { CameraAngle } from '../../lib/keyboard-choices'
import { isRinged, keyFill, type KeyFill, type KeyStates } from '../piano-keyboard/key-look'
import { PIANO_LAYOUT } from '../keyboard-layout'
import { inkOn, KEY_PAINT, KEY_RING } from '../piano-keyboard/key-paint'
import {
  followed,
  frame,
  handEdges,
  inSight,
  litPlaces,
  middleOf,
  PITCH,
  VIEW,
  type Framing,
} from './camera'
import { KEY, keyUnder, keyX } from './keys'
import {
  handPose,
  pressHeld,
  standingPose,
  standsApart,
  standsOf,
  type Choreography,
  type HandPose,
  type Stand,
} from './choreography'
import { FINGER_NAMES } from './fingers'
import { fingerAngles } from './poses'
import { createKeyboard, type Keyboard, type PianoPaint } from './keyboard'
import { placeHand, poseFinger, setUpHand, type HandRig } from './rig'
import type { KeyPlace } from './key-tags'
import { handsLevel, slowFrames, type HandsLevel } from './level'
import { withPaint } from './paint'
import type { PlayedMusic } from './played-music'
import { createPrintedNames } from './printed-names'
import { THEME_ATTRIBUTE } from '@piano/tokens'

export interface StageInput {
  readonly states: KeyStates
  readonly fits: KeyRange
  readonly focused: Midi | null
  readonly angle: CameraAngle
  readonly hands: boolean
  readonly music: PlayedMusic | undefined
  readonly choreography: Choreography | null
  readonly names: ReadonlyMap<Midi, string>
}

export interface Stage {
  update(input: StageInput): void
  keyAt(x: number, y: number): Midi | null
  resize(width: number, height: number): void
  dispose(): void
}

const SKIN = '#d9a77f'

const EASE = {
  playing: 0.012,
  stepping: 0.06,
  place: 0.08,
  camera: 0.14,
  tilt: 0.09,
  fade: 0.15,
} as const

const FILLS = Object.keys(KEY_PAINT).filter((fill): fill is KeyFill => fill in KEY_PAINT)
const RING_TINT = 0.4
const NO_KEYS: ReadonlySet<Midi> = new Set()
const SIDES = ['rh', 'lh'] as const

interface Paints {
  readonly rest: ReadonlyMap<KeyFill, Color>
  readonly down: ReadonlyMap<KeyFill, Color>
  readonly hand: Readonly<Record<Hand, Color>>
  readonly ring: Color
  readonly piano: PianoPaint
  readonly ink: ReadonlyMap<KeyFill, Color>
  readonly inkDown: ReadonlyMap<KeyFill, Color>
}

const readPaints = (host: HTMLElement): Paints =>
  withPaint(host, (paint) => ({
    rest: new Map(FILLS.map((fill) => [fill, paint(KEY_PAINT[fill].rest)])),
    down: new Map(FILLS.map((fill) => [fill, paint(KEY_PAINT[fill].down)])),
    hand: { rh: paint('var(--hand-rh)'), lh: paint('var(--hand-lh)') },
    ring: paint(KEY_RING),
    piano: {
      white: paint('var(--key-white)'),
      black: paint('var(--ink)'),
      bed: paint('var(--key-bed)'),
      felt: paint('var(--key-felt)'),
      case: paint('var(--ink)'),
    },
    ink: new Map(FILLS.map((fill) => [fill, paint(inkOn(fill, false))])),
    inkDown: new Map(FILLS.map((fill) => [fill, paint(inkOn(fill, true))])),
  }))

interface DrawnHand {
  readonly rig: HandRig
  readonly skin: MeshPhysicalMaterial
  readonly place: ReturnType<typeof placeHand>
  pose: HandPose | null
  opacity: number
}

const approach = (from: number, to: number, k: number) =>
  Math.abs(to - from) < 1e-5 ? to : from + (to - from) * k

const HAND_FILES: Readonly<Record<HandsLevel, Readonly<Record<Hand, string>>>> = {
  full: {
    rh: new URL('./assets/right.glb', import.meta.url).href,
    lh: new URL('./assets/left.glb', import.meta.url).href,
  },
  light: {
    rh: new URL('./assets/right-light.glb', import.meta.url).href,
    lh: new URL('./assets/left-light.glb', import.meta.url).href,
  },
}
const SKIN_MAP = new URL('./assets/skin.webp', import.meta.url).href
const SKIN_GLOSS = new URL('./assets/skin-gloss.webp', import.meta.url).href

interface SkinMaps {
  readonly paint: Texture
  readonly gloss: Texture
}

async function loadSkin(): Promise<SkinMaps> {
  const loader = new TextureLoader()
  const [paint, gloss] = await Promise.all([
    loader.loadAsync(SKIN_MAP),
    loader.loadAsync(SKIN_GLOSS),
  ])
  paint.colorSpace = SRGBColorSpace
  for (const map of [paint, gloss]) {
    map.flipY = false
    map.anisotropy = 4
  }
  return { paint, gloss }
}

async function loadHand(side: Hand, level: HandsLevel, maps: SkinMaps): Promise<DrawnHand> {
  const gltf = await new GLTFLoader()
    .setMeshoptDecoder(MeshoptDecoder)
    .loadAsync(HAND_FILES[level][side])
  const rig = setUpHand(side, gltf.scene)
  const skin = new MeshPhysicalMaterial({
    color: new Color().setStyle(SKIN, SRGBColorSpace),
    map: maps.paint,
    roughnessMap: maps.gloss,
    roughness: 1,
    metalness: 0,
    sheen: 0.35,
    sheenRoughness: 0.7,
    transparent: true,
    opacity: 0,
  })
  rig.mesh.material = skin
  rig.mesh.castShadow = true
  rig.mesh.frustumCulled = false
  return { rig, skin, place: placeHand(rig), pose: null, opacity: 0 }
}

function release(hand: DrawnHand) {
  hand.rig.root.traverse((node) => {
    if (node instanceof Mesh) node.geometry.dispose()
  })
  hand.rig.mesh.skeleton.dispose()
  hand.skin.dispose()
}

type Stands = Readonly<Partial<Record<Hand, Stand>>>

const holds = (stand: Stand, down: ReadonlySet<Midi>) => stand.some(({ key }) => down.has(key))

function standsIn({ marks, down = NO_KEYS }: KeyStates, before: Stands = {}): Stands {
  if (!marks) return {}
  return Object.fromEntries(
    SIDES.flatMap((side) => {
      const places = standsOf(marks, side)
      const first = before[side]?.[0]
      const stand =
        places.find((place) => holds(place, down)) ??
        places.find((place) => place[0]?.key === first?.key) ??
        places[0]
      return stand ? [[side, stand] as const] : []
    }),
  )
}

export function createStage(
  canvas: HTMLCanvasElement,
  input: StageInput,
  events: {
    readonly onFailed: () => void
    readonly onHandsFailed: (error: unknown) => void
    readonly onDrawn?: (place: KeyPlace) => void
  },
): Stage {
  const renderer = new WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'low-power',
  })
  renderer.outputColorSpace = SRGBColorSpace
  renderer.toneMapping = NeutralToneMapping
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFShadowMap
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio))
  const scene = new Scene()
  const pmrem = new PMREMGenerator(renderer)
  const room = new RoomEnvironment()
  const environment = pmrem.fromScene(room, 0.04)
  room.dispose()
  scene.environment = environment.texture
  scene.environmentIntensity = 0.45
  scene.add(new HemisphereLight(0xffffff, 0x2a2622, 0.85))
  const sun = new DirectionalLight(0xffffff, 1.7)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.bias = -0.0004
  sun.shadow.normalBias = 0.002
  sun.shadow.radius = 3
  sun.shadow.camera.near = 0.2
  sun.shadow.camera.far = 3
  scene.add(sun, sun.target)
  const keyboard: Keyboard = createKeyboard()
  scene.add(keyboard.group)
  const printed = createPrintedNames()
  scene.add(printed.mesh)
  const camera = new PerspectiveCamera((VIEW.fov * 180) / Math.PI, 1, 0.05, 5)
  camera.rotation.x = -PITCH[input.angle]

  let now = input
  let size = { width: 1, height: 1 }
  let stands = standsIn(now.states)
  const apartNow = () => (!now.hands ? 0 : (now.choreography?.apart ?? standsApart(stands)))
  let apart = apartNow()
  let framing: Framing = frame(size, now.fits, apart, now.angle)
  let cameraX = framing.x
  let standsOver = framing.x
  let tilt = PITCH[input.angle]
  let cameraY = framing.y
  let cameraZ = framing.z
  let paints = readPaints(canvas.parentElement ?? document.body)
  const hands: Partial<Record<Hand, DrawnHand>> = {}
  const painted = new Map<Midi, Color>()
  const keyPress = new Map<Midi, number>()
  let frameId = 0
  let last = 0
  let disposed = false
  let level = handsLevel()
  let handFiles: 'wanted' | 'asked' | 'failed' = 'wanted'
  const watch = slowFrames()

  const aim = () => {
    const across = (2 * Math.tan(VIEW.fov / 2) * framing.y * size.width) / size.height
    sun.target.position.set(cameraX, 0, -0.05)
    sun.position.set(cameraX + 0.35, 1.1, 0.75)
    const reach = across / 2 + 0.15
    sun.shadow.camera.left = -reach
    sun.shadow.camera.right = reach
    sun.shadow.camera.top = 0.45
    sun.shadow.camera.bottom = -0.45
    sun.shadow.camera.updateProjectionMatrix()
  }

  const still = window.matchMedia(REDUCED_MOTION)
  const eased = (dt: number, tau: number) => (still.matches ? 1 : 1 - Math.exp(-dt / tau))

  const poseOf = (side: Hand, down: ReadonlySet<Midi>): HandPose | null => {
    const { choreography } = now
    const played = choreography?.[side]
    if (played && now.music)
      return pressHeld(handPose(played, now.music.tick(), now.music.perSecond), down)
    const stand = choreography ? undefined : stands[side]
    return stand ? standingPose(side, stand, down) : null
  }

  const step = (dt: number): boolean => {
    let moving = false
    const { states, music } = now
    const down = states.down ?? NO_KEYS
    const playing = music?.playing ?? false
    const k = playing ? 1 - Math.exp(-dt / EASE.playing) : eased(dt, EASE.stepping)
    const kPlace = playing ? k : eased(dt, EASE.place)
    const pressedBy = new Map<Midi, { side: Hand; press: number }>()
    const centres: number[] = []
    for (const side of SIDES) {
      const target = poseOf(side, down)
      for (const [key, press] of target?.keys ?? []) {
        const had = pressedBy.get(key)
        if (!had || had.press < press) pressedBy.set(key, { side, press })
      }
      if (target && music?.resting !== side) centres.push(target.x)
      const hand = hands[side]
      if (!hand) continue
      const drawnHere = now.hands && target !== null
      const fadeTo = !drawnHere ? 0 : music?.resting === side ? 1 / 3 : 1
      const kFade = eased(dt, EASE.fade)
      hand.opacity = approach(hand.opacity, fadeTo, kFade)
      hand.rig.root.visible = drawnHere || (hand.pose !== null && hand.opacity > 0)
      if (hand.opacity !== fadeTo) moving = true
      hand.skin.opacity = hand.opacity
      hand.skin.transparent = hand.opacity < 1
      hand.skin.depthWrite = hand.opacity >= 1
      if (!target) continue
      const drawn = hand.pose ?? target
      const fingers = drawn.fingers.map((finger, i) => {
        const to = target.fingers[i] ?? finger
        return {
          dx: approach(finger.dx, to.dx, k),
          black: approach(finger.black, to.black, k),
          press: approach(finger.press, to.press, k),
          key: to.key,
        }
      })
      const pose: HandPose = {
        x: approach(drawn.x, target.x, kPlace),
        depth: approach(drawn.depth, target.depth, kPlace),
        lift: approach(drawn.lift, target.lift, kPlace),
        fingers,
        keys: target.keys,
      }
      if (
        pose.x !== target.x ||
        pose.depth !== target.depth ||
        pose.lift !== target.lift ||
        fingers.some((finger, i) => {
          const to = target.fingers[i]
          return (
            !to || finger.dx !== to.dx || finger.black !== to.black || finger.press !== to.press
          )
        })
      )
        moving = true
      hand.pose = pose
      const { root } = hand.rig
      root.position.copy(hand.place.p).add(new Vector3(pose.x, pose.lift, pose.depth))
      root.quaternion.copy(hand.place.q)
      FINGER_NAMES.forEach((name, i) => {
        const aim = pose.fingers[i]
        if (aim) poseFinger(hand.rig, name, fingerAngles(side, name, aim))
      })
    }
    const keys = new Set<Midi>([
      ...painted.keys(),
      ...(states.marks?.keys() ?? []),
      ...(states.selected ?? []),
      ...(states.wrong ?? []),
      ...down,
      ...pressedBy.keys(),
    ])
    for (const key of keys) {
      const by = pressedBy.get(key)
      const held = down.has(key)
      const target = Math.max(by?.press ?? 0, held ? 1 : 0)
      const press = approach(keyPress.get(key) ?? 0, target, k)
      if (press !== target) moving = true
      const fill = keyFill(key, states)
      const plain = fill === 'white' || fill === 'black'
      const ringed = isRinged({ state: states.marks?.get(key)?.state })
      const own = paints.rest.get(fill) ?? paints.piano.white
      const rest = ringed ? own.clone().lerp(paints.ring, RING_TINT) : own
      const pressed = by && plain ? paints.hand[by.side] : (paints.down.get(fill) ?? rest)
      const paint = held
        ? pressed
        : by
          ? rest.clone().lerp(pressed, Math.min(1, press * 1.5))
          : rest
      keyboard.set(key, press, paint)
      printed.set(key, press, inkFor(fill, held || by !== undefined))
      if (press === 0 && plain && !ringed && !held) {
        painted.delete(key)
        keyPress.delete(key)
      } else {
        painted.set(key, paint)
        keyPress.set(key, press)
      }
    }
    keyboard.commit()
    const lit = litPlaces(states)
    const start = now.music?.playing
      ? standsOver
      : middleOf(centres.length > 0 ? centres : lit, framing)
    const toLit = lit.length > 0 ? inSight(framing, start, lit) : start
    const toHands = centres.length > 0 ? inSight(framing, toLit, centres.flatMap(handEdges)) : toLit
    standsOver = followed(framing, toHands)
    const toX =
      now.focused === null ? standsOver : inSight(framing, standsOver, [keyX(now.focused)])
    cameraX = approach(cameraX, toX, eased(dt, EASE.camera))
    const toTilt = PITCH[now.angle]
    const kTilt = eased(dt, EASE.tilt)
    tilt = approach(tilt, toTilt, kTilt)
    cameraY = approach(cameraY, framing.y, kTilt)
    cameraZ = approach(cameraZ, framing.z, kTilt)
    if (cameraX !== toX || tilt !== toTilt || cameraY !== framing.y || cameraZ !== framing.z)
      moving = true
    camera.rotation.x = -tilt
    camera.position.set(cameraX, cameraY, cameraZ)
    aim()
    renderer.render(scene, camera)
    events.onDrawn?.((key, black) => {
      const at = new Vector3(keyX(key), black ? KEY.blackHeight : 0, -KEY.length).project(camera)
      return [(at.x + 1) / 2, (1 - at.y) / 2]
    })
    return !moving
  }

  const loop = (time: number) => {
    frameId = 0
    if (disposed) return
    const dt = last === 0 ? 1 / 60 : Math.min(0.1, (time - last) / 1000)
    if (last !== 0 && level === 'full' && hands.rh && watch(time - last)) lighten()
    last = time
    const settled = step(dt)
    if (!settled || now.music?.playing) frameId = requestAnimationFrame(loop)
    else last = 0
  }
  const wake = () => {
    if (frameId === 0 && !disposed) frameId = requestAnimationFrame(loop)
  }

  const printNames = () => printed.print(now.names, getComputedStyle(canvas).fontFamily)
  const inkFor = (fill: KeyFill, down = false) =>
    (down ? paints.inkDown : paints.ink).get(fill) ?? paints.piano.case
  const plainNames = () => {
    for (const { midi: key, black } of PIANO_LAYOUT.keys)
      printed.set(key, 0, inkFor(black ? 'black' : 'white'))
  }
  const repaint = () => {
    paints = readPaints(canvas.parentElement ?? document.body)
    keyboard.paint(paints.piano)
    plainNames()
    wake()
  }
  keyboard.paint(paints.piano)
  plainNames()
  printNames()
  void document.fonts.ready.then(() => {
    if (disposed) return
    printNames()
    wake()
  })
  const theme = new MutationObserver(repaint)
  theme.observe(document.documentElement, {
    attributes: true,
    attributeFilter: [THEME_ATTRIBUTE, 'class'],
  })
  const dark = window.matchMedia(DARK_SCHEME)
  dark.addEventListener('change', repaint)

  const lost = (event: Event) => {
    event.preventDefault()
    events.onFailed()
  }
  canvas.addEventListener('webglcontextlost', lost)

  let skin: Promise<SkinMaps> | null = null
  const loadHands = async (at: HandsLevel) => {
    skin ??= loadSkin().catch((error: unknown) => {
      skin = null
      throw error
    })
    const maps = await skin
    const loading = SIDES.map((side) => loadHand(side, at, maps))
    try {
      return await Promise.all(loading)
    } catch (error) {
      for (const hand of await Promise.allSettled(loading))
        if (hand.status === 'fulfilled') release(hand.value)
      throw error
    }
  }
  const handsFailed = (error: unknown) => {
    handFiles = 'failed'
    if (!disposed) events.onHandsFailed(error)
  }
  const show = (drawn: readonly DrawnHand[]) => {
    for (const hand of drawn) {
      const side = hand.rig.side
      const before = hands[side]
      if (disposed) {
        release(hand)
        continue
      }
      if (before) {
        hand.pose = before.pose
        hand.opacity = before.opacity
        scene.remove(before.rig.root)
        release(before)
      }
      hands[side] = hand
      scene.add(hand.rig.root)
    }
    wake()
  }
  function lighten() {
    level = 'light'
    loadHands('light').then(show, handsFailed)
  }
  const needHands = () => {
    if (handFiles !== 'wanted' || !now.hands || !(now.choreography ?? stands.rh ?? stands.lh))
      return
    handFiles = 'asked'
    loadHands(level).then(show, handsFailed)
  }
  needHands()

  return {
    update: (next) => {
      const before = now
      now = next
      const notesChanged = next.choreography !== before.choreography
      if (next.states !== before.states) stands = standsIn(next.states, stands)
      const wasApart = apart
      if (notesChanged || next.states !== before.states || next.hands !== before.hands)
        apart = apartNow()
      if (next.names !== before.names) printNames()
      if (
        apart !== wasApart ||
        next.fits.from !== before.fits.from ||
        next.fits.to !== before.fits.to ||
        next.angle !== before.angle
      )
        framing = frame(size, next.fits, apart, next.angle)
      if (next.hands && !before.hands && handFiles === 'failed') handFiles = 'wanted'
      needHands()
      wake()
    },
    keyAt: (x, y) => {
      camera.updateMatrixWorld()
      const look = new Vector3(2 * x - 1, 1 - 2 * y, 0.5).unproject(camera).sub(camera.position)
      return keyUnder(camera.position, look)
    },
    resize: (width, height) => {
      size = { width: Math.max(1, width), height: Math.max(1, height) }
      renderer.setSize(size.width, size.height, false)
      camera.aspect = size.width / size.height
      camera.updateProjectionMatrix()
      framing = frame(size, now.fits, apart, now.angle)
      cameraY = framing.y
      cameraZ = framing.z
      step(0)
      wake()
    },
    dispose: () => {
      disposed = true
      if (frameId !== 0) cancelAnimationFrame(frameId)
      theme.disconnect()
      dark.removeEventListener('change', repaint)
      canvas.removeEventListener('webglcontextlost', lost)
      keyboard.dispose()
      printed.dispose()
      for (const hand of [hands.rh, hands.lh]) if (hand) release(hand)
      skin?.then(
        (maps) => {
          maps.paint.dispose()
          maps.gloss.dispose()
        },
        () => undefined,
      )
      sun.shadow.dispose()
      environment.dispose()
      pmrem.dispose()
      renderer.dispose()
    },
  }
}
