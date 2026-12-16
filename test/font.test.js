import test from 'ava'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import opentype from 'opentype.js'

import font from '../src/font.js'
import ruby from '../src/ruby.js'
import layout from '../src/layouts.js'
import buildConfig from '../src/config/default.js'

const canvas = { width: 80, height: 80 }
const engine = ruby.loadFont(buildConfig.fontFilepath)
const data = [
  { codepoint: 'U+03B1', glyph: 'α', ruby: 'alpha' },
  { codepoint: 'U+5317', glyph: '北', ruby: 'běi' },
]

const makeConfig = () => ({
  fontName: 'RFC-test',
  formats: ['ttf'],
  workingDir: fs.mkdtempSync(path.join(os.tmpdir(), 'rfc-svg-')),
  layout: {
    base: layout.base.bottom(canvas),
    annotation: layout.annotation.top(canvas),
  },
})

test('svgFilename() encodes the codepoint and the glyph', (t) => {
  t.is(font.svgFilename(data[1]), 'u5317-北.svg')
})

test('generateSvg() writes one svg per datum', (t) => {
  const config = makeConfig()

  font.generateSvg(data, config, { base: engine, annotation: engine })
  t.deepEqual(fs.readdirSync(config.workingDir).sort(), [
    'u03B1-α.svg',
    'u5317-北.svg',
  ])
})

test('build() maps each glyph to its own codepoint', async (t) => {
  const config = makeConfig()
  font.generateSvg(data, config, { base: engine, annotation: engine })

  const result = await font.build(config)
  const built = opentype.parse(new Uint8Array(result.ttf).buffer)

  for (const { glyph } of data) {
    t.not(built.charToGlyph(glyph).index, 0, `${glyph} is missing`)
  }
})

test('build() adds no ligatures', async (t) => {
  const config = makeConfig()
  font.generateSvg(data, config, { base: engine, annotation: engine })

  const result = await font.build(config)
  const built = opentype.parse(new Uint8Array(result.ttf).buffer)

  const ligatureSets = (built.tables.gsub?.lookups ?? [])
    .flatMap((lookup) => lookup.subtables)
    .flatMap((subtable) => subtable.ligatureSets ?? [])

  t.deepEqual(ligatureSets, [])
})
