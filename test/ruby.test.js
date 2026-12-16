import test from 'ava'

import ruby from '../src/ruby.js'
import buildConfig from '../src/config/default.js'

const engine = ruby.loadFont(buildConfig.fontFilepath)

test('loadFont() reads the font family name', (t) => {
  t.truthy(engine.font.names.fontFamily.en)
})

test('default base font covers CJK ideographs', (t) => {
  const glyph = engine.font.charToGlyph('北')

  t.not(glyph.index, 0, 'base font maps 北 to .notdef; run `yarn fetch-fonts`')
})

test('getData() extracts path data', (t) => {
  const doc =
    '<svg xmlns="http://www.w3.org/2000/svg"><path d="M22.64 50.17Q15.01…"/></svg>'

  t.is(ruby.getData(doc), 'M22.64 50.17Q15.01…')
})

test('getBase() creates an svg <path> for the glyph', (t) => {
  const data = ruby.getData(ruby.getBase(engine, '北'))

  t.true(data.length > 0)
})

test('getAnnotation() creates an svg <path> for the ruby text', (t) => {
  const data = ruby.getData(ruby.getAnnotation(engine, 'běi'))

  t.true(data.length > 0)
})
