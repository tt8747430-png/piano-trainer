import type { Hand } from '@piano/music'
import {
  Bone,
  BufferAttribute,
  Euler,
  Group,
  Matrix4,
  Quaternion,
  SkinnedMesh,
  Vector3,
  type BufferGeometry,
  type Object3D,
} from 'three'
import type { Angles, FingerName } from './fingers'
import { PLAY_Z } from './keys'

const chainOf = (finger: FingerName): readonly string[] =>
  finger === 'thumb'
    ? ['thumb-metacarpal', 'thumb-phalanx-proximal', 'thumb-phalanx-distal', 'thumb-tip']
    : ['metacarpal', 'phalanx-proximal', 'phalanx-intermediate', 'phalanx-distal', 'tip'].map(
        (joint) => `${finger}-finger-${joint}`,
      )

const basis = (x: Vector3, y: Vector3, z: Vector3) =>
  new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(x, y, z))

const MOUNT: Readonly<Record<Hand, Quaternion>> = {
  rh: basis(new Vector3(0, 1, 0), new Vector3(0, 0, 1), new Vector3(1, 0, 0)),
  lh: basis(new Vector3(0, -1, 0), new Vector3(0, 0, 1), new Vector3(-1, 0, 0)),
}

const DIP_OF_PIP = 0.62
const IP_OF_MCP = 0.7

const PLACE = { height: 0.06, back: 0.042, yaw: 0.1, pitch: 0.18, roll: -0.05 } as const

interface Rest {
  readonly p: Vector3
  readonly q: Quaternion
}

interface FingerRig {
  readonly chain: readonly string[]
  readonly axes: { readonly flex: Vector3; readonly spread: Vector3; readonly abduct: Vector3 }
  readonly distal: number
  readonly at: readonly Vector3[]
  readonly turned: readonly Quaternion[]
}

export interface HandRig {
  readonly side: Hand
  readonly root: Group
  readonly model: Object3D
  readonly mesh: SkinnedMesh
  readonly bones: ReadonlyMap<string, Bone>
  readonly rest: ReadonlyMap<string, Rest>
  readonly palm: Vector3
  readonly main: readonly string[]
  readonly fingers: Readonly<Record<FingerName, FingerRig>>
}

const component = (attribute: BufferAttribute, i: number, c: number) =>
  c === 0
    ? attribute.getX(i)
    : c === 1
      ? attribute.getY(i)
      : c === 2
        ? attribute.getZ(i)
        : attribute.getW(i)

const across = (a: Vector3, d: Vector3) => a.clone().addScaledVector(d, -a.dot(d)).normalize()

function attribute(geometry: BufferGeometry, name: string): BufferAttribute {
  const found = geometry.getAttribute(name)
  if (!(found instanceof BufferAttribute)) throw new Error(`The hand has no ${name}`)
  return found
}

function restOf(rest: ReadonlyMap<string, Rest>, joint: string): Rest {
  const found = rest.get(joint)
  if (!found) throw new Error(`The hand has no ${joint}`)
  return found
}

export function setUpHand(side: Hand, model: Object3D): HandRig {
  const root = new Group()
  root.add(model)
  model.quaternion.copy(MOUNT[side])
  const bones = new Map<string, Bone>()
  const meshes: SkinnedMesh[] = []
  model.traverse((node) => {
    if (node instanceof Bone) bones.set(node.name, node)
    if (node instanceof SkinnedMesh) meshes.push(node)
  })
  const [skinned] = meshes
  if (!skinned) throw new Error('The hand has no skin')
  const rest = new Map<string, Rest>(
    [...bones].map(([name, bone]) => [
      name,
      { p: bone.position.clone(), q: bone.quaternion.clone() },
    ]),
  )
  const palm = new Vector3(side === 'rh' ? -1 : 1, 0, 0)
  const position = attribute(skinned.geometry, 'position')
  const index = attribute(skinned.geometry, 'skinIndex')
  const weight = attribute(skinned.geometry, 'skinWeight')
  const main: string[] = []
  for (let v = 0; v < position.count; v += 1) {
    let best = 0
    let joint = 0
    for (let c = 0; c < 4; c += 1) {
      const w = component(weight, v, c)
      if (w > best) {
        best = w
        joint = component(index, v, c)
      }
    }
    main.push(skinned.skeleton.bones[joint]?.name ?? '')
  }
  const fingerOf = (finger: FingerName): FingerRig => {
    const chain = chainOf(finger)
    const p = chain.map((joint) => restOf(rest, joint).p)
    const [p0, p1, , p3, p4] = p
    if (!p0 || !p1 || !p3) throw new Error(`The hand's ${finger} is not whole`)
    let axes: FingerRig['axes']
    if (finger === 'thumb') {
      const d = p3.clone().sub(p0).normalize()
      const dm = p3.clone().sub(p1).normalize()
      axes = {
        spread: palm.clone(),
        abduct: d.clone().cross(across(palm, d)).normalize(),
        flex: dm
          .clone()
          .cross(
            across(
              palm
                .clone()
                .multiplyScalar(0.6)
                .add(new Vector3(0, 0, 0.8)),
              dm,
            ),
          )
          .normalize(),
      }
    } else {
      if (!p4) throw new Error(`The hand's ${finger} is not whole`)
      const d = p4.clone().sub(p1).normalize()
      const flex = d.clone().cross(across(palm, d)).normalize()
      axes = { flex, spread: palm.clone(), abduct: flex.clone() }
    }
    return {
      chain,
      axes,
      distal: finger === 'thumb' ? 2 : 3,
      at: p.map((joint) => joint.clone()),
      turned: chain.map((joint) => restOf(rest, joint).q.clone()),
    }
  }
  return {
    side,
    root,
    model,
    mesh: skinned,
    bones,
    rest,
    palm,
    main,
    fingers: {
      thumb: fingerOf('thumb'),
      index: fingerOf('index'),
      middle: fingerOf('middle'),
      ring: fingerOf('ring'),
      pinky: fingerOf('pinky'),
    },
  }
}

const turn = new Quaternion()
const centre = new Vector3()

function rotate(
  at: readonly Vector3[],
  turned: readonly Quaternion[],
  from: number,
  about: number,
  axis: Vector3,
  angle: number,
) {
  if (!angle) return
  turn.setFromAxisAngle(axis, angle)
  const pivot = at[about]
  if (!pivot) return
  centre.copy(pivot)
  for (let j = from; j < at.length; j += 1) {
    at[j]?.sub(centre).applyQuaternion(turn).add(centre)
    turned[j]?.premultiply(turn)
  }
}

function chainPose(hand: HandRig, finger: FingerName, angles: Angles): FingerRig {
  const rig = hand.fingers[finger]
  rig.chain.forEach((joint, j) => {
    const rest = restOf(hand.rest, joint)
    rig.at[j]?.copy(rest.p)
    rig.turned[j]?.copy(rest.q)
  })
  const { at, turned, axes } = rig
  if (finger === 'thumb') {
    const [spread, abduct, bend] = angles
    rotate(at, turned, 2, 2, axes.flex, bend * IP_OF_MCP)
    rotate(at, turned, 1, 1, axes.flex, bend)
    rotate(at, turned, 0, 0, axes.abduct, abduct)
    rotate(at, turned, 0, 0, axes.spread, spread)
  } else {
    const [knuckle, middle, spread] = angles
    rotate(at, turned, 3, 3, axes.flex, middle * DIP_OF_PIP)
    rotate(at, turned, 2, 2, axes.flex, middle)
    rotate(at, turned, 1, 1, axes.flex, knuckle)
    rotate(at, turned, 1, 1, axes.spread, spread)
  }
  return rig
}

export function poseFinger(hand: HandRig, finger: FingerName, angles: Angles) {
  const rig = chainPose(hand, finger, angles)
  for (let j = finger === 'thumb' ? 0 : 1; j < rig.chain.length; j += 1) {
    const bone = hand.bones.get(rig.chain[j] ?? '')
    const at = rig.at[j]
    const turned = rig.turned[j]
    if (bone && at && turned) {
      bone.position.copy(at)
      bone.quaternion.copy(turned)
    }
  }
}

const PLACE_Z = PLAY_Z.white.middle

export function placeHand(hand: HandRig): { readonly p: Vector3; readonly q: Quaternion } {
  const sign = hand.side === 'rh' ? 1 : -1
  const q = new Quaternion().setFromEuler(
    new Euler(PLACE.pitch, PLACE.yaw * sign, PLACE.roll * sign, 'YXZ'),
  )
  const knuckle = restOf(hand.rest, 'middle-finger-phalanx-proximal')
    .p.clone()
    .applyQuaternion(MOUNT[hand.side])
    .applyQuaternion(q)
  const at = new Vector3(0, PLACE.height, PLACE_Z + PLACE.back)
  return { q, p: at.sub(knuckle) }
}
