import { expect, it } from 'vitest'
import { controlsOf, type OptionShape } from './controls'

const option = (name: string, type: string, more: Partial<OptionShape> = {}): OptionShape => ({
  name,
  type,
  required: false,
  ...more,
})

it.each([
  [option('on', 'boolean'), {}, { kind: 'switch', name: 'on', value: false }],
  [option('on', 'boolean', { preset: 'true' }), {}, { kind: 'switch', name: 'on', value: true }],
  [option('on', 'true'), {}, { kind: 'switch', name: 'on', value: false }],
  [option('label', 'string'), {}, { kind: 'text', name: 'label', value: '' }],
  [option('title', 'ReactNode'), { title: 'Song' }, { kind: 'text', name: 'title', value: 'Song' }],
  [option('step', 'number', { preset: '1' }), {}, { kind: 'number', name: 'step', value: 1 }],
  [
    option('size', 'Size', { preset: "'md'", values: ['md', 'lg'] }),
    {},
    { kind: 'choice', name: 'size', value: 'md', values: ['md', 'lg'], optional: false },
  ],
  [
    option('size', 'Size', { values: ['large', 'default'] }),
    {},
    {
      kind: 'choice',
      name: 'size',
      value: 'default',
      values: ['default', 'large'],
      optional: false,
    },
  ],
  [
    option('value', 'V', { required: true }),
    { value: 'left', options: [{ value: 'left' }, { value: 'right' }] },
    { kind: 'choice', name: 'value', value: 'left', values: ['left', 'right'], optional: false },
  ],
  [
    option('value', 'V'),
    { value: 'left', options: [{ value: 'left' }, { value: 'right' }] },
    { kind: 'choice', name: 'value', value: 'left', values: ['left', 'right'], optional: false },
  ],
  [
    option('tone', 'Tone', { values: ['destructive'] }),
    {},
    { kind: 'choice', name: 'tone', value: undefined, values: ['destructive'], optional: true },
  ],
  [
    option('tone', 'Tone', { values: ['destructive'] }),
    { tone: 'destructive' },
    { kind: 'choice', name: 'tone', value: 'destructive', values: ['destructive'], optional: true },
  ],
])('gives $name the control its type asks for', (given, props, control) => {
  expect(controlsOf([given], props)).toEqual([control])
})

it('offers nothing for what a switch can’t set', () => {
  const options = [option('className', 'string'), option('onClick', '() => void')]
  expect(controlsOf(options, {})).toEqual([])
})
