import { join } from 'node:path'
import { makeSet, sourceArgument } from './lib.mjs'

const source = sourceArgument('node scripts/samples/brushes.mjs <GM Drum Kits/Brush folder>')

const PIECES = {
  kick: { file: 'Std Kick 7_L_.wav', seconds: 1.2 },
  snare: { file: 'Brush Snr 1_L__a100.wav', seconds: 1.2 },
  rim: { file: 'Rim Tap_L__a100.wav', seconds: 0.8 },
  hatClosed: { file: 'Hi-Hat Closed_L__a170.wav', seconds: 0.6 },
  hatOpen: { file: 'Hi-Hat Half-Open_L__a70.wav', seconds: 2.5 },
  hatPedal: { file: 'Hi-Hat Foot_L__a170.wav', seconds: 0.8 },
  ride: { file: 'Ride1_L__a115.wav', seconds: 3 },
  rideBell: { file: 'BellRide_L__a130.wav', seconds: 3 },
  crash: { file: 'Crsh 1_L__a80.wav', seconds: 3.5 },
  tomHigh: { file: 'Hi Studio_L_.wav', seconds: 1.5 },
  tomMid: { file: 'Md Studio_L_.wav', seconds: 1.5 },
  tomFloor: { file: 'Flr Studio_L_.wav', seconds: 1.5 },
}

makeSet('drums-brushes', {
  instrument: 'drumsBrushes',
  set: 'FluidR3 GM, Brush kit',
  licence: 'MIT',
  layers: [{ name: 'normal', upTo: 1 }],
  bitrate: '128k',
  entries: Object.entries(PIECES).map(([voice, piece]) => ({
    file: `normal/${voice}.m4a`,
    inputs: [{ path: join(source, piece.file), weight: 1 }],
    seconds: piece.seconds,
    voice,
    layer: 'normal',
  })),
})
