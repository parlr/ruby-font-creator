import jsonfile from 'jsonfile'
import yargs from 'yargs'
import { hideBin } from 'yargs/helpers'

import font from './src/font.js'
import helpers from './src/helpers.js'
import ruby from './src/ruby.js'

async function start(cliArguments) {
  let config = await helpers.setBuildConfig(cliArguments)
  config = helpers.setDataSource(config, cliArguments)
  config = helpers.setFontName(config, cliArguments)

  const data = await jsonfile.readFile(config.dataSource)
  const engines = {
    base: ruby.loadFont(config.baseFontFilepath),
    annotation: ruby.loadFont(config.annotationFontFilepath),
  }

  await helpers.prepare(config)
  font.generateSvg(data, config, engines)

  const fontData = await font.build(config)
  await helpers.generateFontFiles(fontData, config)
}

start(yargs(hideBin(process.argv)).parse()).catch((error) => {
  console.error(error)
  process.exitCode = 1
})
