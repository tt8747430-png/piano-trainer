"""Build the 3D piano's hands from the MakeHuman base mesh (CC0).

Writes, into --out:
  right.glb, left.glb              level 2 (Catmull-Clark twice), the full hands
  right-light.glb, left-light.glb  level 1, for slow devices
  skin.webp                        the painted skin, multiplied by the skin tone in the app
  skin-gloss.webp                  roughness in its green channel (glossy nails)

Each hand is cut at the wrist, capped, rigged to the 25 WebXR joint names the app's rig expects
(packages/ui/src/music/piano-hands/rig.ts), skinned with MakeHuman's own default-rig weights, subdivided
with Blender keeping weights and UVs, and compressed with gltfpack (meshopt, positions and UVs left
as floats so the rig reads them in metres). The left hand is the right one mirrored.

Run with the Python that has `bpy` (see README.md):
  python -I build-hand.py --data <mpfb2-2.0.18>/src/mpfb/data --out <folder>
"""

import argparse
import gzip
import json
import math
import os
import struct
import subprocess
import sys

import bpy  # first: it puts Blender's own modules, bmesh among them, on the path
import bmesh  # noqa: E402
import numpy as np
from PIL import Image

FINGERS = ['index', 'middle', 'ring', 'pinky']
THUMB = ['thumb-metacarpal', 'thumb-phalanx-proximal', 'thumb-phalanx-distal', 'thumb-tip']
PARTS = ['metacarpal', 'phalanx-proximal', 'phalanx-intermediate', 'phalanx-distal', 'tip']
JOINTS = ['wrist', *THUMB, *[f'{f}-finger-{p}' for f in FINGERS for p in PARTS]]

CUBE = {
    'wrist': 'joint-r-hand',
    'thumb-metacarpal': 'joint-r-finger-1-1',
    'thumb-phalanx-proximal': 'joint-r-finger-1-2',
    'thumb-phalanx-distal': 'joint-r-finger-1-3',
    'thumb-tip': 'joint-r-finger-1-4',
}
BONE = {
    'finger1-1.R': 'thumb-metacarpal',
    'finger1-2.R': 'thumb-phalanx-proximal',
    'finger1-3.R': 'thumb-phalanx-distal',
}
for n, finger in enumerate(FINGERS):
    k = n + 2
    CUBE[f'{finger}-finger-metacarpal'] = 'joint-r-hand-3' if n < 2 else 'joint-r-hand-2'
    CUBE[f'{finger}-finger-phalanx-proximal'] = f'joint-r-finger-{k}-1'
    CUBE[f'{finger}-finger-phalanx-intermediate'] = f'joint-r-finger-{k}-2'
    CUBE[f'{finger}-finger-phalanx-distal'] = f'joint-r-finger-{k}-3'
    CUBE[f'{finger}-finger-tip'] = f'joint-r-finger-{k}-4'
    BONE[f'metacarpal{n + 1}.R'] = f'{finger}-finger-metacarpal'
    BONE[f'finger{k}-1.R'] = f'{finger}-finger-phalanx-proximal'
    BONE[f'finger{k}-2.R'] = f'{finger}-finger-phalanx-intermediate'
    BONE[f'finger{k}-3.R'] = f'{finger}-finger-phalanx-distal'
ARM = {'wrist.R', 'lowerarm01.R', 'lowerarm02.R'}

# MakeHuman's own finger-length slider (a CC0 target), set per finger for a pianist's reach:
# half-way for the thumb, index and middle, further for the ring finger and nearly all the way
# for the little finger, which is short in MakeHuman. Then the fingers are as long as the
# hands the pose table was first tuned on, and every finger can press its key.
LENGTHEN = 'hands/r-hand-fingers-length-incr'
LENGTH_BY_FINGER = {'thumb': 0.5, 'index': 0.5, 'middle': 0.5, 'ring': 0.7, 'pinky': 0.9}
CUT = 0.035
KNUCKLE = np.array([0.0366, -0.0359, 0.0074])
MAP = 1024
GLOSS_MAP = 256


def read_obj(path):
    vertices, uvs, faces = [], [], []
    group = None
    with open(path) as source:
        for line in source:
            if line.startswith('v '):
                vertices.append([float(x) for x in line.split()[1:4]])
            elif line.startswith('vt '):
                uvs.append([float(x) for x in line.split()[1:3]])
            elif line.startswith('g '):
                group = line.split()[1]
            elif line.startswith('f '):
                corners = [tuple(int(i) - 1 for i in c.split('/')[:2]) for c in line.split()[1:]]
                faces.append((group, corners))
    return np.array(vertices) * 0.1, np.array(uvs), faces


def with_targets(vertices, faces, table, data):
    """Lengthens each finger by its share of the slider, following the skin weights."""
    names = ['thumb', *FINGERS]
    owner = {'1': 'thumb', '2': 'index', '3': 'middle', '4': 'ring', '5': 'pinky'}
    share = np.zeros((len(vertices), len(names)))
    for j, joint in enumerate(JOINTS):
        finger = next((n for n in names if joint.startswith(n)), None)
        if finger and 'metacarpal' not in joint:
            share[:, names.index(finger)] += table[:, j]
    for group, corners in faces:
        if group and group.startswith('joint-r-finger-'):
            finger = owner[group.split('-')[3]]
            for v, _ in corners:
                share[v] = 0
                share[v, names.index(finger)] = 1
    whole = share.sum(1)
    amount = share @ np.array([LENGTH_BY_FINGER[n] for n in names])
    amount += (1 - np.clip(whole, 0, 1)) * LENGTH_BY_FINGER['middle']
    vertices = vertices.copy()
    with gzip.open(f'{data}/targets/{LENGTHEN}.target.gz', 'rt') as source:
        for line in source:
            if line.strip() and not line.startswith('#'):
                i, dx, dy, dz = line.split()
                v = int(i)
                vertices[v] += amount[v] * 0.1 * np.array([float(dx), float(dy), float(dz)])
    return vertices


def joints_of(vertices, faces):
    cubes = {}
    for group, corners in faces:
        if group and group.startswith('joint-r-'):
            cubes.setdefault(group, set()).update(v for v, _ in corners)
    return {joint: vertices[sorted(cubes[cube])].mean(0) for joint, cube in CUBE.items()}


def frame_of(joints):
    f = joints['middle-finger-phalanx-proximal'] - joints['wrist']
    f /= np.linalg.norm(f)
    a = joints['index-finger-phalanx-proximal'] - joints['pinky-finger-phalanx-proximal']
    a -= f * a.dot(f)
    a /= np.linalg.norm(a)
    b = np.cross(f, a)
    source = np.stack([f, a, b], axis=1)
    target = np.array([[0, 0, 1], [-1, 0, 0], [0, -1, 0]], dtype=float)
    turn = target @ source.T
    shift = KNUCKLE - turn @ joints['middle-finger-phalanx-proximal']
    return lambda p: (turn @ np.asarray(p).T).T + shift, f


def weights_of(path, count):
    data = json.load(open(path))
    table = np.zeros((count, len(JOINTS)))
    arm = np.zeros(count)
    for bone, pairs in data['weights'].items():
        joint = BONE.get(bone)
        for vertex, weight in pairs:
            if joint:
                table[vertex, JOINTS.index(joint)] += weight
            elif bone in ARM:
                table[vertex, 0] += weight
            else:
                arm[vertex] += weight
    return table, arm, data['license']


def cut_hand(vertices, uvs, faces, weights, other, joints, forward):
    wrist = joints['wrist']
    hand_weight = weights.sum(1)
    near = (vertices - wrist) @ forward > -CUT
    near &= np.linalg.norm(vertices - wrist, axis=1) < 0.3
    near &= hand_weight > 0.5 * (hand_weight + other)
    kept = [(c) for g, c in faces if g == 'body' and all(near[v] for v, _ in c)]
    used = sorted({v for c in kept for v, _ in c})
    index = {v: i for i, v in enumerate(used)}
    return (
        vertices[used],
        [[(index[v], t) for v, t in c] for c in kept],
        weights[used],
    )


def boundary_loop(faces):
    edges = {}
    for face in faces:
        n = len(face)
        for k in range(n):
            a, b = face[k][0], face[(k + 1) % n][0]
            key = (min(a, b), max(a, b))
            edges.setdefault(key, []).append((a, b))
    open_edges = [pairs[0] for pairs in edges.values() if len(pairs) == 1]
    after = {a: b for a, b in open_edges}
    start = open_edges[0][0]
    loop = [start]
    while after[loop[-1]] != start:
        loop.append(after[loop[-1]])
    if len(loop) != len(open_edges):
        raise SystemExit(f'The cut left {len(open_edges)} open edges, not one loop of {len(loop)}')
    return loop


def capped(vertices, faces, weights, uvs, forward, joints):
    loop = boundary_loop(faces)
    ring = vertices[loop]
    centre = ring.mean(0) - forward * 0.006
    c = len(vertices)
    vertices = np.vstack([vertices, centre])
    weights = np.vstack([weights, np.eye(len(JOINTS))[0]])
    side = np.cross(forward, [0, 0, 1.0])
    side /= np.linalg.norm(side)
    up = np.cross(forward, side)
    radius = np.linalg.norm(ring - centre, axis=1).max()
    corner_uvs = list(uvs)

    def cap_uv(p):
        corner_uvs.append([(p - centre) @ side / radius, (p - centre) @ up / radius])
        return len(corner_uvs) - 1

    cap = []
    for k in range(len(loop)):
        a, b = loop[k], loop[(k + 1) % len(loop)]
        cap.append([(b, cap_uv(vertices[b])), (a, cap_uv(vertices[a])), (c, cap_uv(centre))])
    return vertices, faces, cap, weights, corner_uvs


def blender_mesh(vertices, faces, cap, weights, uvs, levels):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    mesh = bpy.data.meshes.new('hand')
    every = faces + cap
    mesh.from_pydata(vertices.tolist(), [], [[v for v, _ in face] for face in every])
    layer = mesh.uv_layers.new(name='UVMap')
    loop = 0
    for face in every:
        for _, t in face:
            layer.data[loop].uv = tuple(uvs[t])
            loop += 1
    mesh.validate()
    hand = bpy.data.objects.new('hand', mesh)
    bpy.context.scene.collection.objects.link(hand)
    groups = [hand.vertex_groups.new(name=joint) for joint in JOINTS]
    for v, row in enumerate(weights):
        for j in np.nonzero(row > 1e-4)[0]:
            groups[j].add([v], float(row[j]), 'REPLACE')
    cap_ids = set(range(len(faces), len(every)))
    pack_uvs(hand, cap_ids)
    if levels:
        modifier = hand.modifiers.new('smooth', 'SUBSURF')
        modifier.levels = levels
        modifier.render_levels = levels
        modifier.uv_smooth = 'PRESERVE_BOUNDARIES'
        modifier.boundary_smooth = 'ALL'
        bpy.context.view_layer.objects.active = hand
        bpy.ops.object.modifier_apply(modifier='smooth')
    return hand


def pack_uvs(hand, cap_ids):
    mesh = hand.data
    bm = bmesh.new()
    bm.from_mesh(mesh)
    uv = bm.loops.layers.uv.active
    bm.faces.ensure_lookup_table()
    # MakeHuman's UVs place the hand inside the whole body's map; the cap has its own disc.
    # Pack every island of the hand into one square so the skin map is the hand alone.
    for face in bm.faces:
        if face.index in cap_ids:
            for loop in face.loops:
                loop[uv].uv = (loop[uv].uv.x + 3, loop[uv].uv.y + 3)
    bm.to_mesh(mesh)
    bm.free()
    bpy.context.view_layer.objects.active = hand
    hand.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.select_all(action='SELECT')
    bpy.ops.uv.average_islands_scale()
    bpy.ops.uv.pack_islands(rotate=False, margin=0.01, scale=True)
    bpy.ops.object.mode_set(mode='OBJECT')


def read_back(hand):
    mesh = hand.data
    n = len(mesh.vertices)
    positions = np.zeros(n * 3)
    mesh.vertices.foreach_get('co', positions)
    positions = positions.reshape(n, 3)
    mesh.shade_smooth()
    normals = np.zeros(n * 3)
    mesh.vertices.foreach_get('normal', normals)
    normals = normals.reshape(n, 3)
    weights = np.zeros((n, len(JOINTS)))
    index = {g.index: JOINTS.index(g.name) for g in hand.vertex_groups}
    for v in mesh.vertices:
        for g in v.groups:
            weights[v.index, index[g.group]] = g.weight
    loops = len(mesh.loops)
    loop_vertex = np.zeros(loops, dtype=np.int64)
    mesh.loops.foreach_get('vertex_index', loop_vertex)
    loop_uv = np.zeros(loops * 2)
    mesh.uv_layers.active.data.foreach_get('uv', loop_uv)
    loop_uv = loop_uv.reshape(loops, 2)
    triangles = []
    for polygon in mesh.polygons:
        ids = list(range(polygon.loop_start, polygon.loop_start + polygon.loop_total))
        for k in range(1, len(ids) - 1):
            triangles.append([ids[0], ids[k], ids[k + 1]])
    # One glTF vertex per (position, uv) pair; normals stay shared, so seams do not show.
    keys = {}
    corner = np.zeros(loops, dtype=np.int64)
    out_vertex, out_uv = [], []
    for loop in range(loops):
        key = (int(loop_vertex[loop]), round(loop_uv[loop, 0], 6), round(loop_uv[loop, 1], 6))
        if key not in keys:
            keys[key] = len(out_vertex)
            out_vertex.append(key[0])
            out_uv.append(loop_uv[loop])
        corner[loop] = keys[key]
    source = np.array(out_vertex)
    return {
        'position': positions[source],
        'normal': normals[source],
        'uv': np.array(out_uv),
        'weights': weights[source],
        'triangles': corner[np.array(triangles)],
    }


def four_strongest(weights):
    order = np.argsort(-weights, axis=1)[:, :4]
    picked = np.take_along_axis(weights, order, axis=1)
    picked /= picked.sum(1, keepdims=True)
    return order.astype(np.uint8), picked.astype(np.float32)


def write_glb(path, hand, joints, mirror):
    position = hand['position'].copy()
    normal = hand['normal'].copy()
    triangles = hand['triangles'].copy()
    at = {name: np.array(p, dtype=float) for name, p in joints.items()}
    if mirror:
        position[:, 0] *= -1
        normal[:, 0] *= -1
        triangles = triangles[:, ::-1]
        for name in at:
            at[name][0] *= -1
    normal /= np.linalg.norm(normal, axis=1, keepdims=True)
    uv = hand['uv'].copy()
    uv[:, 1] = 1 - uv[:, 1]
    index, weight = four_strongest(hand['weights'])
    inverse = np.zeros((len(JOINTS), 16), dtype=np.float32)
    for j, name in enumerate(JOINTS):
        matrix = np.eye(4)
        matrix[:3, 3] = -at[name]
        inverse[j] = matrix.T.reshape(16)
    blobs = [
        position.astype(np.float32),
        normal.astype(np.float32),
        uv.astype(np.float32),
        index,
        weight,
        triangles.astype(np.uint32).reshape(-1),
        inverse,
    ]
    views, accessors, data = [], [], b''
    kinds = [
        ('VEC3', 5126, 34962),
        ('VEC3', 5126, 34962),
        ('VEC2', 5126, 34962),
        ('VEC4', 5121, 34962),
        ('VEC4', 5126, 34962),
        ('SCALAR', 5125, 34963),
        ('MAT4', 5126, None),
    ]
    for blob, (kind, component, target) in zip(blobs, kinds):
        raw = np.ascontiguousarray(blob).tobytes()
        view = {'buffer': 0, 'byteOffset': len(data), 'byteLength': len(raw)}
        if target:
            view['target'] = target
        views.append(view)
        accessor = {
            'bufferView': len(views) - 1,
            'componentType': component,
            'count': len(blob),
            'type': kind,
        }
        if blob is blobs[0]:
            accessor['min'] = position.min(0).tolist()
            accessor['max'] = position.max(0).tolist()
        accessors.append(accessor)
        data += raw + b'\0' * (-len(raw) % 4)
    nodes = [{'name': name, 'translation': at[name].tolist()} for name in JOINTS]
    nodes.append({'name': 'hand', 'mesh': 0, 'skin': 0})
    nodes.append({'name': 'Armature', 'children': [len(JOINTS), *range(len(JOINTS))]})
    gltf = {
        'asset': {'version': '2.0', 'generator': 'piano-trainer scripts/hand/build-hand.py'},
        'scene': 0,
        'scenes': [{'nodes': [len(nodes) - 1]}],
        'nodes': nodes,
        'meshes': [
            {
                'name': 'hand',
                'primitives': [
                    {
                        'attributes': {
                            'POSITION': 0,
                            'NORMAL': 1,
                            'TEXCOORD_0': 2,
                            'JOINTS_0': 3,
                            'WEIGHTS_0': 4,
                        },
                        'indices': 5,
                        'material': 0,
                    }
                ],
            }
        ],
        'materials': [{'name': 'skin', 'pbrMetallicRoughness': {'metallicFactor': 0}}],
        'skins': [{'joints': list(range(len(JOINTS))), 'inverseBindMatrices': 6}],
        'accessors': accessors,
        'bufferViews': views,
        'buffers': [{'byteLength': len(data)}],
    }
    text = json.dumps(gltf, separators=(',', ':')).encode()
    text += b' ' * (-len(text) % 4)
    with open(path, 'wb') as out:
        out.write(struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(text) + 8 + len(data)))
        out.write(struct.pack('<II', len(text), 0x4E4F534A) + text)
        out.write(struct.pack('<II', len(data), 0x004E4942) + data)


# --- The painted skin (S3): no photo; rosier tips and knuckles, warm between the fingers,
# plain lighter glossy nails, lighter palms. The map multiplies the app's skin tone.

SKIN = np.array([0.9, 0.9, 0.9])
PALM = np.array([0.98, 0.95, 0.93])
TIP = np.array([0.93, 0.8, 0.79])
KNUCKLE_TINT = np.array([0.92, 0.83, 0.81])
WEB = np.array([0.92, 0.83, 0.77])
NAIL = np.array([0.99, 0.9, 0.88])
NAIL_EDGE = np.array([1.0, 0.97, 0.94])


def smoothstep(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1)
    return t * t * (3 - 2 * t)


def chains(joints):
    out = {'thumb': [joints[n] for n in THUMB]}
    for finger in FINGERS:
        out[finger] = [joints[f'{finger}-finger-{p}'] for p in PARTS]
    return out


def paint(points, normals, joints, ends):
    n = len(points)
    colour = np.tile(SKIN, (n, 1))
    gloss = np.full(n, 0.62)
    palm_side = smoothstep(0.1, 0.6, -normals[:, 0])
    colour = colour * (1 - palm_side[:, None]) + PALM * palm_side[:, None]
    gloss += 0.05 * palm_side
    rosy = np.zeros(n)
    web = np.zeros(n)
    nail = np.zeros(n)
    edge = np.zeros(n)
    back = np.array([1.0, 0, 0])
    for finger, chain in chains(joints).items():
        distal, tip = (chain[2], chain[3]) if finger == 'thumb' else (chain[3], chain[4])
        axis = tip - distal
        length = np.linalg.norm(axis)
        axis /= length
        end = ends[finger]
        rel = points - distal
        u = rel @ axis
        radial = rel - np.outer(u, axis)
        dorsal = back - axis * back.dot(axis)
        dorsal /= np.linalg.norm(dorsal)
        lateral = np.cross(dorsal, axis)
        t = radial @ dorsal
        l = radial @ lateral
        r = np.linalg.norm(radial, axis=1) + 1e-9
        on_finger = (u > -0.004) & (r < 0.016)
        # Tips: the whole last pad rosier, strongest under the nail's free edge and on the pad.
        rosy = np.maximum(rosy, on_finger * smoothstep(0.25 * end, end, u) * 0.85)
        # The nail: an oval on the back of the last phalanx, from 42% of it to the tip.
        start = end * (0.46 if finger == 'thumb' else 0.42)
        half = np.maximum(1e-4, r * (0.78 if finger == 'thumb' else 0.74))
        along = (u - start) / max(1e-4, end - start)
        across = l / half
        shape = 1 - across**2
        rounded = np.sqrt(np.clip(along / 0.18, 0, 1))
        inside = (t > 0) & (along > 0) & (along < 1.08) & on_finger
        nail_k = inside * smoothstep(0.0, 0.12, shape * rounded) * smoothstep(0.1, 0.45, t / r)
        nail = np.maximum(nail, nail_k)
        edge = np.maximum(edge, nail_k * smoothstep(0.82, 0.98, along))
        # Knuckles on the back of the hand: a soft rosy patch over each finger joint.
        for k in ([1, 2] if finger == 'thumb' else [1, 2, 3]):
            d = np.linalg.norm(points - chain[k], axis=1)
            facing = smoothstep(0.0, 0.5, ((points - chain[k]) @ back) / (d + 1e-9))
            rosy = np.maximum(rosy, (1 - smoothstep(0.0, 0.011, d)) * facing * 0.6)
    proximal = [joints[f'{f}-finger-phalanx-proximal'] for f in FINGERS]
    webs = [(proximal[k] + proximal[k + 1]) / 2 for k in range(3)]
    webs.append((joints['thumb-phalanx-proximal'] + proximal[0]) / 2)
    for p in webs:
        d = np.linalg.norm(points - p, axis=1)
        web = np.maximum(web, 1 - smoothstep(0.0, 0.016, d))
    colour = colour * (1 - web[:, None] * 0.8) + WEB * web[:, None] * 0.8
    tint = np.clip(rosy, 0, 1)
    tip_mix = colour * (1 - tint[:, None]) + TIP * tint[:, None]
    knuckle_mix = colour * (1 - tint[:, None]) + KNUCKLE_TINT * tint[:, None]
    colour = np.where((palm_side > 0.5)[:, None], tip_mix, (tip_mix + knuckle_mix) / 2)
    nail_colour = NAIL * (1 - edge[:, None]) + NAIL_EDGE * edge[:, None]
    colour = colour * (1 - nail[:, None]) + nail_colour * nail[:, None]
    gloss = gloss * (1 - nail) + 0.22 * nail
    return np.clip(colour, 0, 1), np.clip(gloss, 0, 1)


def rasterise(hand, size):
    """Each texel's 3D point and normal, by barycentric interpolation over the UV triangles."""
    uv = hand['uv'] * size - 0.5
    points = np.zeros((size, size, 3))
    normals = np.zeros((size, size, 3))
    filled = np.zeros((size, size), dtype=bool)
    for tri in hand['triangles']:
        a, b, c = uv[tri]
        lo = np.floor(np.minimum(np.minimum(a, b), c)).astype(int)
        hi = np.ceil(np.maximum(np.maximum(a, b), c)).astype(int)
        lo = np.clip(lo, 0, size - 1)
        hi = np.clip(hi, 0, size - 1)
        xs, ys = np.meshgrid(np.arange(lo[0], hi[0] + 1), np.arange(lo[1], hi[1] + 1))
        p = np.stack([xs.ravel(), ys.ravel()], 1).astype(float)
        m = np.array([b - a, c - a]).T
        det = np.linalg.det(m)
        if abs(det) < 1e-12:
            continue
        w = np.linalg.solve(m, (p - a).T).T
        l0 = 1 - w[:, 0] - w[:, 1]
        inside = (w[:, 0] >= -0.02) & (w[:, 1] >= -0.02) & (l0 >= -0.02)
        if not inside.any():
            continue
        bary = np.stack([l0, w[:, 0], w[:, 1]], 1)[inside]
        px = p[inside].astype(int)
        points[px[:, 1], px[:, 0]] = bary @ hand['position'][tri]
        normals[px[:, 1], px[:, 0]] = bary @ hand['normal'][tri]
        filled[px[:, 1], px[:, 0]] = True
    return points, normals, filled


def bleed(image, filled, steps=8):
    """Spread each island's edge outward so filtering never samples the empty background."""
    image = image.copy()
    have = filled.copy()
    for _ in range(steps):
        total = np.zeros_like(image)
        count = np.zeros(have.shape)
        for dy, dx in [(-1, 0), (1, 0), (0, -1), (0, 1)]:
            shifted = np.roll(np.roll(have, dy, 0), dx, 1)
            total += np.roll(np.roll(image * have[..., None], dy, 0), dx, 1)
            count += shifted
        grow = (~have) & (count > 0)
        image[grow] = total[grow] / count[grow][:, None]
        have |= grow
    image[~have] = image[have].mean(0)
    return image


def finger_ends(hand, joints):
    ends = {}
    for finger, chain in chains(joints).items():
        distal, tip = (chain[2], chain[3]) if finger == 'thumb' else (chain[3], chain[4])
        name = 'thumb-phalanx-distal' if finger == 'thumb' else f'{finger}-finger-phalanx-distal'
        axis = (tip - distal) / np.linalg.norm(tip - distal)
        main = hand['weights'].argmax(1) == JOINTS.index(name)
        ends[finger] = float(((hand['position'][main] - distal) @ axis).max())
    return ends


def paint_maps(hand, joints, out):
    ends = finger_ends(hand, joints)
    points, normals, filled = rasterise(hand, MAP)
    flat_points = points[filled]
    flat_normals = normals[filled]
    flat_normals /= np.linalg.norm(flat_normals, axis=1, keepdims=True) + 1e-9
    colour, gloss = paint(flat_points, flat_normals, joints, ends)
    image = np.zeros((MAP, MAP, 3))
    image[filled] = colour
    image = bleed(image, filled)
    Image.fromarray((image[::-1] * 255 + 0.5).astype(np.uint8)).save(
        f'{out}/skin.webp', quality=82, method=6
    )
    rough = np.zeros((MAP, MAP, 3))
    rough[filled] = gloss[:, None]
    rough = bleed(rough, filled)
    small = Image.fromarray((rough[::-1] * 255 + 0.5).astype(np.uint8)).resize(
        (GLOSS_MAP, GLOSS_MAP), Image.LANCZOS
    )
    small.save(f'{out}/skin-gloss.webp', quality=80, method=6)


def pack(raw, final):
    subprocess.run(
        ['npx', '--yes', 'gltfpack@0.25.0', '-i', raw, '-o', final, '-cc', '-kn', '-km', '-kv',
         '-vpf', '-vtf'],
        check=True,
    )
    os.remove(raw)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--data', required=True)
    parser.add_argument('--out', required=True)
    args = parser.parse_args(sys.argv[sys.argv.index('--') + 1 :] if '--' in sys.argv else None)
    vertices, uvs, faces = read_obj(f'{args.data}/3dobjs/base.obj')
    table, other, licence = weights_of(f'{args.data}/rigs/standard/weights.default.json', len(vertices))
    vertices = with_targets(vertices, faces, table, args.data)
    joints = joints_of(vertices, faces)
    place, forward = frame_of(joints)
    print(f'Weights licence: {licence}')
    cut, cut_faces, cut_weights = cut_hand(vertices, uvs, faces, table, other, joints, forward)
    moved = place(cut)
    at = {name: place(p) for name, p in joints.items()}
    forward_here = at['middle-finger-phalanx-proximal'] - at['wrist']
    forward_here /= np.linalg.norm(forward_here)
    moved, cut_faces, cap, cut_weights, corner_uvs = capped(
        moved, cut_faces, cut_weights, uvs, forward_here, at
    )
    cut_weights /= cut_weights.sum(1, keepdims=True)
    os.makedirs(args.out, exist_ok=True)
    painted = False
    for levels, suffix in [(2, ''), (1, '-light')]:
        hand = read_back(blender_mesh(moved, cut_faces, cap, cut_weights, corner_uvs, levels))
        print(f'Level {levels}: {len(hand["position"])} vertices, {len(hand["triangles"])} triangles')
        if not painted:
            paint_maps(hand, at, args.out)
            painted = True
        for side, mirror in [('right', False), ('left', True)]:
            raw = f'{args.out}/{side}{suffix}.raw.glb'
            write_glb(raw, hand, at, mirror)
            pack(raw, f'{args.out}/{side}{suffix}.glb')
    for name in sorted(os.listdir(args.out)):
        print(f'{name}: {os.path.getsize(os.path.join(args.out, name)):,} bytes')


if __name__ == '__main__':
    main()
