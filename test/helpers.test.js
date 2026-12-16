import test from 'ava'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

import helpers from '../src/helpers.js'

const makeTempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'rfc-'))

test('setFontName(): use name from config file', (t) => {
  const config = { fontName: 'RFC-config-font-name' }

  const newConfig = helpers.setFontName(config, {})
  t.is(newConfig.fontName, 'RFC-config-font-name')
})

test('setFontName(): use name from CLI argument --font-name', (t) => {
  const argv = { fontName: 'RFC-cli-font-name' }
  const config = { fontName: 'RFC-config-font-name' }

  const newConfig = helpers.setFontName(config, argv)
  t.is(newConfig.fontName, 'RFC-cli-font-name')
})

test('setDataSource(): use default path', (t) => {
  const config = { dataSource: './data.json' }

  const newConfig = helpers.setDataSource(config, {})
  t.is(newConfig.dataSource, './data.json')
})

test('setDataSource(): use CLI --data as path', (t) => {
  const argv = { data: '/tmp/../tmp/data.json' }
  const config = { dataSource: './data.json' }

  const newConfig = helpers.setDataSource(config, argv)
  t.is(newConfig.dataSource, '/tmp/data.json')
})

test('setBuildConfig(): use default config', async (t) => {
  const config = await helpers.setBuildConfig({})
  t.truthy(config.layout)
})

test('setBuildConfig(): resolve CLI --config from the working directory', async (t) => {
  const argv = { config: './src/config/bottom.js' }

  const config = await helpers.setBuildConfig(argv)
  t.is(config.layout.annotation.anchor, 'bottom center')
})

test('setBuildConfig(): use fontFilepath for base and annotation by default', async (t) => {
  const config = await helpers.setBuildConfig({})

  t.is(config.baseFontFilepath, config.fontFilepath)
  t.is(config.annotationFontFilepath, config.fontFilepath)
})

test('setBuildConfig(): keep explicit base and annotation fonts', async (t) => {
  const argv = { config: './src/config/top.tifinagh.js' }

  const config = await helpers.setBuildConfig(argv)
  t.regex(config.baseFontFilepath, /NotoSansTifinagh/)
  t.regex(config.annotationFontFilepath, /NotoSans-Regular/)
})

test('setBuildConfig(): keep config getters working', async (t) => {
  const config = await helpers.setBuildConfig({})

  t.is(config.layout.base.anchor, 'bottom center')
  t.true(config.destFilename.endsWith(config.fontName))
})

test('prepare(): create the working directory and its parents', async (t) => {
  const workingDir = path.join(makeTempDir(), 'build', 'svg')

  await helpers.prepare({ workingDir })
  t.true(fs.existsSync(workingDir))
})

test('writeFont(): write content to destination', async (t) => {
  const destination = path.join(makeTempDir(), 'font.txt')

  await helpers.writeFont('hello', destination)
  t.is(fs.readFileSync(destination, 'utf8'), 'hello')
})

test('generateFontFiles(): write one file per format', async (t) => {
  const buildDir = makeTempDir()
  const content = { ttf: 'ttf-data', woff2: 'woff2-data' }
  const config = { formats: ['ttf', 'woff2'], fontName: 'RFC', buildDir }

  await helpers.generateFontFiles(content, config)
  t.is(fs.readFileSync(path.join(buildDir, 'RFC.ttf'), 'utf8'), 'ttf-data')
  t.is(fs.readFileSync(path.join(buildDir, 'RFC.woff2'), 'utf8'), 'woff2-data')
})

test('generateFontFiles(): reject when a format is missing', async (t) => {
  const config = { formats: ['ttf'], fontName: 'RFC', buildDir: makeTempDir() }

  await t.throwsAsync(helpers.generateFontFiles({}, config), {
    message: /no ttf data/,
  })
})
